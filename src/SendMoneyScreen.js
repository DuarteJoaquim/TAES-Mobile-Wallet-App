import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, addDoc, query, getDocs, where } from 'firebase/firestore'; // Add these imports
import firestore from './firebase_setup/firebase';

// Import your image assets
import sendMoneyIcon from '../assets/transactionIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const SendMoneyScreen = ({ navigation }) => {
  const [receiverPhoneNumber, setReceiverPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [receiverPhoneNumberError, setReceiverPhoneNumberError] = useState(false);
  const [phoneNumberError, setPhoneNumberError] = useState(false);

  const validatePhoneNumber = () => {
    return receiverPhoneNumber.length === 9;
  };

  const handleCancel = () => {
    // Navigate to DashboardScreen
    navigation.navigate('DashboardScreen');
  };

  const handleAmountChange = (text) => {
    // Allow only numeric values
    setAmount(text.replace(/[^0-9]/g, ''));
  };

  const handleSubmit = async () => {
    let isValid = true;
    let phoneNumberExists = false;

    if (!validatePhoneNumber()) {
      setReceiverPhoneNumberError(true);
      isValid = false;
    }

    const userCollectionRef = collection(firestore, 'UserData');

    try {
      const userQuery = query(userCollectionRef, where('phoneNumber', '==', receiverPhoneNumber));
      const querySnapshot = await getDocs(userQuery);

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.phoneNumber === receiverPhoneNumber) {
          phoneNumberExists = true;
        }
      });

      if (!phoneNumberExists) {
        setPhoneNumberError(true);
        isValid = false;
      }

      const senderPhoneNumber = await AsyncStorage.getItem('phoneNumber');

      if (isValid) {
        try {
          const tableRef = collection(firestore, 'Transactions');
          const docRef = await addDoc(tableRef, {
            receiverPhoneNumber,
            amount: amount,
            senderPhoneNumber,
            date: new Date(),
            description: description,
          });

          console.log('Document successfully added!');

          await AsyncStorage.setItem('phoneNumber', receiverPhoneNumber);
          await AsyncStorage.setItem('subcollectionId', docRef.id);

          // Redirect to DashboardScreen after successful registration
          navigation.navigate('InsertPinScreen');
        } catch (error) {
          console.error('Error adding document: ', error);
        }
      }
    } catch (error) {
      console.error('Error querying document:', error);
    }
  };

  const handleReceiverPhoneNumberChange = (text) => {
    setReceiverPhoneNumber(text.replace(/[^0-9]/g, ''));
    setReceiverPhoneNumberError(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Enviar Dinheiro</Text>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nº Telemovel"
          keyboardType="numeric"
          value={receiverPhoneNumber}
          onChangeText={handleReceiverPhoneNumberChange}
          maxLength={9}
        />
        {receiverPhoneNumberError && <Text style={styles.errorLabel}>Telemóvel tem de ter 9 digitos</Text>}

        <TextInput
          style={styles.input}
          placeholder="Quantia"
          keyboardType="numeric"  // Enforce numeric keyboard
          value={amount}
          onChangeText={handleAmountChange}
          maxLength={9}
        />

        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Descrição"
          multiline
          numberOfLines={4}
          maxLength={50}
          value={description}
          onChangeText={(text) => setDescription(text)}
        />
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Image source={sendMoneyIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Enviar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleCancel}>
          <Image source={cancelIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: '#222', alignItems: 'center' },
  label: { fontSize: 30, fontWeight: 'bold', color: '#fff', marginBottom: 30 },
  formContainer: { width: '80%' },
  input: {
    backgroundColor: '#444',
    color: '#fff',
    height: 40,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  descriptionInput: { height: 80, paddingTop: 10 }, // Adjust paddingTop as needed
  buttonsContainer: { marginTop: 20, flexDirection: 'row', justifyContent: 'space-between', width: '60%' },
  button: { width: '45%', marginBottom: 10, alignItems: 'center' },
  icon: { width: 50, height: 50, marginBottom: 5 },
  buttonLabel: { color: '#fff', textAlign: 'center', numberOfLines: 1 },
  errorLabel: {
    color: 'red',
    fontSize: 12,
    alignSelf: 'flex-center',
    marginLeft: 10,
    marginTop: 1,
  },
});

export default SendMoneyScreen;
