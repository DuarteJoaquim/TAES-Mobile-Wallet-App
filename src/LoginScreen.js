import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { addDoc, collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';

import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

import loginIcon from '../assets/loginIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const LoginScreen = ({ navigation }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [phoneNumberError, setPhoneNumberError] = useState(false);
    const [passwordError, setPasswordError] = useState(false);
    const [loginError, setLoginError] = useState(false);
    const [phoneExistError, setphoneExistError] = useState(false);


    const handleCancel = () => {
        // Navigate back to SendMoneyScreen
        navigation.navigate('WelcomeScreen');
    };

    const validatePhoneNumber = () => {
        return phoneNumber.length === 9;
    };

    const validatePassword = () => {
        return password.length <= 20;
    };
    const handlePhoneNumberChange = (text) => {
        setPhoneNumber(text.replace(/[^0-9]/g, ''));
        setPhoneNumberError(false);
    };
    const handlePasswordChange = (text) => {
        setPassword(text.slice(0, 20));
        setPasswordError(text.length < 5 || text.length === 0);
    };
    const handleLogin = async () => {
        try {
          let isValid = true;
          let phoneNumberExists = false;
          let passwordCorrect = false;
      
          const usersRef = collection(firestore, 'UserData');
          const querySnapshot = await getDocs(usersRef);
      
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            if (data.phoneNumber === phoneNumber) {
              phoneNumberExists = true;
              // Check the password only if the phone number exists
              if (data.password === password) {
                passwordCorrect = true;
              }
            }
          });
      
          if (!phoneNumberExists) {
            setphoneExistError(true);
            isValid = false;
          }
      
          if (!passwordCorrect) {
            setLoginError(true);
            isValid = false;
          }
      
          if (!validatePhoneNumber()) {
            setPhoneNumberError(true);
            isValid = false;
          }
      
          if (password.trim() === '' || !validatePassword()) {
            setPasswordError(true);
            isValid = false;
          }
      
          if (isValid) {
            // Redirect to DashboardScreen after successful login
      
            const userQuery = query(usersRef, where('phoneNumber', '==', phoneNumber));
            const userQuerySnapshot = await getDocs(userQuery);
      
            if (!userQuerySnapshot.empty) {
              const userDoc = userQuerySnapshot.docs[0];
              
              // Store phone number and subcollectionId in AsyncStorage
              await AsyncStorage.setItem('phoneNumber', phoneNumber);
              await AsyncStorage.setItem('pin', userDoc.data().pin);
              console.log(userDoc.data().pin);
              await AsyncStorage.setItem('password', userDoc.data().password);
              const myJson = JSON.stringify(userDoc.data().Amount);
              await AsyncStorage.setItem('balance', myJson);
              console.log("balance: " + userDoc.data().amount);
              await AsyncStorage.setItem('subcollectionId', userDoc.id);
      
              navigation.navigate('DashboardScreen');
            }
          }
        } catch (error) {
          console.error('Error during login:', error);
        }
      };
      

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Login</Text>

            <View style={styles.formContainer}>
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
                {phoneExistError && <Text style={styles.errorLabel}>Telemóvel não existe</Text>}


                <TextInput
                    style={styles.input}
                    placeholder="Palavra-Passe"
                    placeholderTextColor="#FFFFFF"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={handlePasswordChange}
                    minLength={5}
                />
                {passwordError && <Text style={styles.errorLabel}>Palavra-passe deve ter no mínimo 5 caracteres</Text>}
                {loginError && <Text style={styles.errorLabel}>Palavra-Passe incorreta</Text>}
            </View>

            <View style={styles.buttonsContainer}>
                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Image source={loginIcon} style={styles.icon} />
                    <Text style={styles.buttonLabel}>Login</Text>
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
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#222',
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    formContainer: {
        width: '80%',
    },
    input: {
        backgroundColor: '#444',
        color: '#fff',
        height: 40,
        marginBottom: 10,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '60%',
        marginTop: 20,
    },
    loginButton: {
        backgroundColor: '#34c759',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 8,
        flexDirection: 'column',
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#ff3b30',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 8,
        flexDirection: 'column',
        alignItems: 'center',
    },
    buttonIcon: {
        width: 24,
        height: 24,
        marginBottom: 5,
    },
    buttonLabel: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    button: { width: '45%', marginBottom: 10, alignItems: 'center' },
    icon: { width: 50, height: 50, marginBottom: 5 },
    passwordInput: {
        flex: 1,
        height: 40,
        paddingLeft: 10,
        backgroundColor: '#444',
    },
    passwordVisibilityIcon: {
        position: 'absolute',
        top: 8,
        right: 10,
    },
    errorLabel: {
        color: 'red',
        fontSize: 12,
        alignSelf: 'center',
        marginLeft: 10,
        marginTop: 1,
    },
});

export default LoginScreen;
