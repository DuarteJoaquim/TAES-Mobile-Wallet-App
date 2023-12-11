import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

import piggyIcon from '../assets/piggyIcon.png';


const PiggyBankScreen = ({ navigation }) => {

  const [userData, setUserData] = useState(null);
  
  const navigateToAddFunds = () => {
    navigation.navigate('AddFundsScreen');
  };

  const navigateToRemoveFunds = () => {
    navigation.navigate('RemoveFundsScreen');
  };


    const getUserData = async () => {
      try {
        const subcollectionId = await AsyncStorage.getItem('subcollectionId');
        if (subcollectionId) {
          const userDocRef = doc(firestore, 'UserData', subcollectionId);
          const userDocSnapshot = await getDoc(userDocRef);

          if (userDocSnapshot.exists()) {
            const userData = userDocSnapshot.data();
            const updatedBalance = navigation.params?.updatedBalance;

            if (updatedBalance !== undefined) {
              const newAmount = updatedBalance; // Atualiza o Amount com o valor recebido
              setUserData(prevData => ({ ...prevData, Amount: newAmount }));

              // Atualiza o banco de dados com o novo valor do Amount
              await updateDoc(userDocRef, { Amount: newAmount });

            } else {
              setUserData(userData);
              console.log("userData.PiggyBank: " + userData.PiggyBank)
              if (userData.PiggyBank === undefined) {
                await updateDoc(userDocRef, { PiggyBank: 0 });
              }
              console.log("PiggyBank: " + userData.PiggyBank)
            }

          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      getUserData();
    });

    return unsubscribe;
  }, [navigation]);

  
  return (
    <View style={styles.container}>
      <View style={styles.piggyContainer}>
      <Image source={piggyIcon} style={styles.piggyIcon} />
      <Text style={styles.piggyBankValue}>{userData?.PiggyBank || '0'}€</Text>
    </View>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.addButton} onPress={navigateToAddFunds}>
          <Text style={styles.buttonLabel}>Adicionar Fundos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.removeButton} onPress={navigateToRemoveFunds}>
          <Text style={styles.buttonLabel}>Remover Fundos</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.backButton} onPress={async () => {
          if (userData && userData.Amount !== undefined) {
            const newAmount = userData.Amount; // Obtém o valor atualizado do Amount
            const subcollectionId = await AsyncStorage.getItem('subcollectionId');
            const userDocRef = doc(firestore, 'UserData', subcollectionId);

            try {
              await updateDoc(userDocRef, { Amount: newAmount });
              navigation.navigate('DashboardScreen', { updatedBalance: newAmount });
            } catch (error) {
              console.error('Error updating database:', error);
            }
          } else {
            navigation.goBack(); // Se não houver um valor atualizado, apenas volta
          }
        }}>
          <Text style={styles.buttonLabel}>Voltar</Text>
      </TouchableOpacity>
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


  piggyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  piggyBankValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  piggyIcon: {
    width: 55,
    height: 55, 
    marginBottom: 15,
  },

  buttonsContainer: {
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#34c759',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 10,
  },
  removeButton: {
    backgroundColor: '#ff3b30',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  backButton: {
    position: 'absolute',
    bottom: 20,
    backgroundColor: '#636366',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default PiggyBankScreen;
