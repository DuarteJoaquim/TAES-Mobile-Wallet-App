import React, { useState } from 'react';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import firestore from './firebase_setup/firebase';
import { StyleSheet, Text, View, TextInput, Button, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RegisterScreen = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [phoneNumberError, setPhoneNumberError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [phoneNumberExists,setPhoneNumberExists] = useState(false);


  const validatePhoneNumber = () => {
    return phoneNumber.length === 9;
  };

  const validatePassword = () => {
    return password.length >= 5 && password.length <= 20;
  };

  const validatePin = () => {
    return pin.length === 4;
  };

  const handlePhoneNumberChange = (text) => {
    setPhoneNumber(text.replace(/[^0-9]/g, ''));
    setPhoneNumberError(false);
  };

  const handlePinChange = (text) => {
    setPin(text.replace(/[^0-9]/g, ''));
    setPinError(false);
  };

  const handlePasswordChange = (text) => {
    setPassword(text.slice(0, 20));
    setPasswordError(text.length < 5 || text.length === 0);
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleTogglePinVisibility = () => {
    setShowPin(!showPin);
  };

  const handleRegister = async () => {
    let isValid = true;

    if (!validatePhoneNumber()) {
      setPhoneNumberError(true);
      isValid = false;
    }

    if (!validatePassword()) {
      setPasswordError(true);
      isValid = false;
    }

    if (!validatePin()) {
      setPinError(true);
      isValid = false;
    }

    const usersRef = collection(firestore,'UserData');
    const querySnapshot = await getDocs(usersRef);


      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.phoneNumber === phoneNumber) {
          setPhoneNumberExists(true);
          isValid = false;
        }
      });

    if (isValid) {
      try {
        const tableRef = collection(firestore, 'UserData');
        const docRef = await addDoc(tableRef, {
          phoneNumber,
          password,
          pin,
          Amount: 0,
          PiggyBank: 0,
        });

        console.log('Document successfully added!');

        await AsyncStorage.setItem('phoneNumber', phoneNumber);
        await AsyncStorage.setItem('subcollectionId', docRef.id);
        await AsyncStorage.setItem('pin', pin);
        const balance = '0';
        const myJson = JSON.stringify(balance);
        const piggybank = '0';
        const myJson1 = JSON.stringify(piggybank);
        await AsyncStorage.setItem('balance', myJson);
        await AsyncStorage.setItem('piggyBank', myJson1);

        navigation.navigate('DashboardScreen'); // Redirecionar após o registro bem-sucedido
      } catch (error) {
        console.error('Error adding document: ', error);
      }
    }
  };



  const handleCancel = () => {
    console.log('Registration canceled');
    navigation.navigate('WelcomeScreen');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registar</Text>

      <TextInput
        style={styles.input}
        placeholder="Nº Telemovel"
        placeholderTextColor="#FFFFFF"
        inputMode="numeric"
        value={phoneNumber}
        onChangeText={handlePhoneNumberChange}
        maxLength={9}
      />
      {phoneNumberError && <Text style={styles.errorLabel}>Telemóvel tem de ter 9 digitos</Text>}
      {phoneNumberExists && <Text style={styles.errorLabel}>Numero de telemovel já existente</Text>}

      <View style={styles.passwordInputContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Palavra-Passe"
          placeholderTextColor="#FFFFFF"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={handlePasswordChange}
          minLength={5}
        />
       
      </View>
      {passwordError && <Text style={styles.errorLabel}>Palavra-passe deve ter no mínimo 5 caracteres</Text>}

      <View style={styles.passwordInputContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="PIN"
          placeholderTextColor="#FFFFFF"
          inputMode="numeric"
          secureTextEntry={!showPin}
          value={pin}
          onChangeText={handlePinChange}
          maxLength={4}
        />
       
      </View>
      {pinError && <Text style={styles.errorLabel}>PIN deve ter 4 digitos</Text>}

      <View style={styles.button}>
        <Button title="Registar" onPress={handleRegister} color="#2196F3" />
      </View>

      <View style={styles.button}>
        <Button title="Cancelar" onPress={handleCancel} color="#2196F3" />
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#222',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#fff',
  },
  input: {
    height: 40,
    width: '60%',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    paddingLeft: 10,
    backgroundColor: '#444',
    color: '#fff',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    backgroundColor: '#444',
    color: '#fff',
    position: 'relative',
  },
  passwordInput: {
    flex: 1,
    height: 40,
    paddingLeft: 10,
    backgroundColor: '#444',
    color: '#fff',
  },
  passwordVisibilityIcon: {
    position: 'absolute',
    top: 8,
    right: 10,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
    width: '40%',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  errorLabel: {
    color: 'red',
    fontSize: 12,
    alignSelf: 'center',
    marginLeft: 10,
    marginTop: 1,
  },
});

export default RegisterScreen;
