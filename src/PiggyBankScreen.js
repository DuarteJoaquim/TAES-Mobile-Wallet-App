import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';

const PiggyBankScreen = ({ navigation }) => {
  const navigateToAddFunds = () => {
    navigation.navigate('AddFundsScreen');
  };

  const navigateToRemoveFunds = () => {
    navigation.navigate('RemoveFundsScreen');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.piggyBankValue}>0€</Text>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.addButton} onPress={navigateToAddFunds}>
          <Text style={styles.buttonLabel}>Adicionar Fundos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.removeButton} onPress={navigateToRemoveFunds}>
          <Text style={styles.buttonLabel}>Remover Fundos</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
  piggyBankValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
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
