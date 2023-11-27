import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, TextInput } from 'react-native';

// Import your image assets
import sendMoneyIcon from '../assets/transactionIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const SendMoneyScreen = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState(false);

  const validatePhoneNumber = () => {
    return phoneNumber.length === 9;
  };

  const handleCancel = () => {
    // Navigate to DashboardScreen
    navigation.navigate('DashboardScreen');
  };

  const formatMoney = (text) => {
    // Format money input to "00,00€"
    const formattedText = text.replace(/[^\d,]/g, '');
    const [integerPart, decimalPart] = formattedText.split(',');

    if (integerPart && decimalPart) {
      const formattedAmount = `${integerPart},${decimalPart.slice(0, 2)}`;
      setAmount(`${formattedAmount}€`);
    } else if (integerPart) {
      setAmount(`${integerPart}€`);
    } else {
      setAmount('');
    }
  };

  const handleAmountChange = (text) => {
    formatMoney(text);
  };

  const handleSubmit = () => {
    let isValid = true;

    if (!validatePhoneNumber()) {
      setPhoneNumberError(true);
      isValid = false;
    }
    if (isValid) {
      // Implement your registration logic here
      console.log('Registering...');

      // Redirect to DashboardScreen after successful registration
      navigation.navigate('InsertPinScreen');
    }
  };

  const handlePhoneNumberChange = (text) => {
    setPhoneNumber(text.replace(/[^0-9]/g, ''));
    setPhoneNumberError(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Enviar Dinheiro</Text>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nº Telemovel"
          keyboardType="numeric"
          value={phoneNumber}
          onChangeText={handlePhoneNumberChange}
          maxLength={9}
        />
        {phoneNumberError && <Text style={styles.errorLabel}>Telemóvel tem de ter 9 digitos</Text>}

        <TextInput
          style={styles.input}
          placeholder="Valor"
          value={amount}
          onChangeText={handleAmountChange}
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
