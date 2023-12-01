import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';

import checkIcon from '../assets/checkIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const AddFundsScreen = ({ navigation }) => {
  const [amount, setAmount] = useState('');

  const handleConfirm = () => {
    // Implement your logic for confirming the funds addition
    console.log(`Confirming funds addition: ${amount}`);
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
          <Text style={styles.label}>Saldo Autorizado</Text>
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
