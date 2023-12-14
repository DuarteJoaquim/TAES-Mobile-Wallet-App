import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { addDoc, collection, getDocs, deleteDoc,doc } from 'firebase/firestore';
import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = ({ navigation }) => {
  const [pin, setPin] = useState('');
  const [InvalidBalanceError, setBalanceError] = useState(false);

  const HandleDeleteCard = async () => {
        const usersRef = collection(firestore, 'UserData');
        const subcollectionId = await AsyncStorage.getItem("subcollectionId");
        const balance = await AsyncStorage.getItem('balance');
        let isValid = true;
        if (balance != 0){
            setBalanceError(true);
            isValid = false;
        } 

        if(isValid){
            const documentRef = doc(firestore, 'UserData', subcollectionId);
            await deleteDoc(documentRef);
            navigation.navigate('WelcomeScreen');
        }
  }
    const handleCancel = () => {
      navigation.navigate("DashboardScreen");
    };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Settings</Text>

      <TouchableOpacity style={styles.addButton} onPress={(HandleDeleteCard)}>
          <Text style={styles.buttonLabel}>Eliminar V-cards</Text>
        </TouchableOpacity>
        {InvalidBalanceError && <Text style={styles.errorLabel}>V-card não pode ter dinheiro para ser eliminado.</Text>}
      
      <TouchableOpacity style={styles.cancelButton} onPress={(handleCancel)}>
          <Text style={styles.buttonLabel}>Voltar</Text>
      </TouchableOpacity>
  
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
  addButton: {
    backgroundColor: '#ff3b30',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 10,
  },
  cancelButton: {
      position: 'absolute',
      bottom: 20,
      backgroundColor: '#636366',
      paddingVertical: 15,
      paddingHorizontal: 30,
      borderRadius: 8,
  },
  errorLabel: {
    color: 'red',
    fontSize: 12,
    alignSelf: 'flex-center',
    marginLeft: 10,
    marginTop: 1,
},
buttonLabel: {
  color: '#fff',
  fontSize: 18,
  fontWeight: 'bold',
  textAlign: 'center',
},
});

export default SettingsScreen;
