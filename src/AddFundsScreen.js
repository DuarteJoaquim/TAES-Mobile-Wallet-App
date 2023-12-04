import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { collection, doc, updateDoc } from 'firebase/firestore';
import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';


import checkIcon from '../assets/checkIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const AddFundsScreen = ({ navigation }) => {
  const [amount, setAmount] = useState('');

  const handleConfirm = async () => {
    try {
      const userCollectionRef = collection(firestore, 'UserData'); // Sua coleção no Firestore

      // Aqui, substitua 'userID' pelo ID do usuário logado, se estiver usando autenticação, ou pelo ID do documento correspondente ao usuário
      const userDocRef = doc(userCollectionRef, 'userID'); // 'userID' deve ser substituído pelo ID do usuário

      const userDocSnapshot = await userDocRef.get();
      if (userDocSnapshot.exists()) {
        const userData = userDocSnapshot.data();
        const currentAmount = userData.Amount || 0;
        const currentPiggyBank = userData.PiggyBank || 0;

        if (Number(amount) <= currentAmount) {
          const newAmount = currentAmount - Number(amount);
          const newPiggyBank = currentPiggyBank + Number(amount);

          await updateDoc(userDocRef, { Amount: newAmount, PiggyBank: newPiggyBank });

          console.log(`Fundos Adicionados: ${amount}`);
          navigation.navigate('PiggyBankScreen');
        } else {
          console.log('Insufficient funds!');
          // Trate o caso de fundos insuficientes
        }
      }
    } catch (error) {
      console.error('Error transferring funds:', error);
      // Trate o erro aqui
    }
  };


  const handleCancel = () => {
    // Implement your logic for canceling the funds addition
    navigation.navigate('PiggyBankScreen');
  };

  return (
    <View style={styles.container}>
      <View style={styles.balanceContainer}>
        <View style={styles.balanceItem}>
          <Text style={styles.label}>Saldo Contabilístico</Text>
          <Text style={styles.value}>10€</Text>
        </View>

        <View style={styles.balanceItem}>
          <Text style={styles.label}>Piggy Bank</Text>
          <Text style={styles.value}>20€</Text>
        </View>
      </View>

      <Text style={styles.amountLabel}>Valor</Text>
      <TextInput
        style={styles.amountInput}
        placeholder="Insira o valor"
        keyboardType="numeric"
        value={amount}
        onChangeText={(text) => setAmount(text)}
      />

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.button} onPress={handleConfirm}>
          <Image source={checkIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Confirmar</Text>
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
  container: {
    flex: 1,
    justifyContent: 'top',
    paddingTop: 100,
    alignItems: 'center',
    backgroundColor: '#222',
  },
  balanceContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  balanceItem: {
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    color: '#fff',
    fontSize: 20,
  },
  value: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
  amountLabel: {
    color: '#fff',
    fontSize: 24,
    marginBottom: 10,
  },
  amountInput: {
    backgroundColor: '#444',
    color: '#fff',
    height: 40,
    width: '80%',
    marginBottom: 20,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',

  },
  confirmButton: {
    backgroundColor: '#34c759',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ff3b30',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  buttonLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  button: { width: '45%', marginBottom: 10, alignItems: 'center' },
  icon: { width: 50, height: 50, marginBottom: 5 },
});

export default AddFundsScreen;
