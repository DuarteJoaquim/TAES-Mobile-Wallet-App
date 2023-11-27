import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';

// Import your image assets
import checkIcon from '../assets/checkIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const InsertPinScreen = ({ navigation }) => {
  const [pin, setPin] = useState('');

  const handleSubmit = () => {
    // Implement logic to handle confirmation with the pin
    console.log('Confirmed with Pin:', pin);
  };

  const handleCancel = () => {
    // Navigate back to SendMoneyScreen
    navigation.navigate('SendMoneyScreen');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Insira o Pin</Text>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Pin"
          secureTextEntry={true}
          keyboardType="numeric"
          maxLength={4}
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ''))}
        />
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Image source={checkIcon} style={styles.icon} />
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
  buttonsContainer: { marginTop: 20, flexDirection: 'row', justifyContent: 'space-between', width: '60%' },
  button: { width: '45%', marginBottom: 10, alignItems: 'center' },
  icon: { width: 50, height: 50, marginBottom: 5 },
  buttonLabel: { color: '#fff', textAlign: 'center', numberOfLines: 1 },
});

export default InsertPinScreen;
