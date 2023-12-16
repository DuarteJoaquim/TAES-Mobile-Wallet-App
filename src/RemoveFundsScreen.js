import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import firestore from "./firebase_setup/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";

import checkIcon from "../assets/checkIcon.png";
import cancelIcon from "../assets/cancelIcon.png";
import piggyIcon from "../assets/piggyIcon.png";

const RemoveFundsScreen = ({ navigation }) => {
  const [amount, setAmount] = useState("");
  const [userData, setUserData] = useState(null);
  const [saldoError, setSaldoError] = useState(false);
  const [saldoZeroError, setSaldoZeroError] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [pinWrongError, setPinWrongError] = useState(false);
  const [pin, setPin] = useState("");

  useEffect(() => {
    const getUserData = async () => {
      try {
        const subcollectionId = await AsyncStorage.getItem("subcollectionId");
        if (subcollectionId) {
          const userDocRef = doc(firestore, "UserData", subcollectionId);
          const userDocSnapshot = await getDoc(userDocRef);

          if (userDocSnapshot.exists()) {
            const userData = userDocSnapshot.data();
            setUserData(userData);
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    getUserData();
  }, []);

  const handleAmountChange = (text) => {
    // Allow only numbers and a dot, and limit to 2 decimal places
    const sanitizedText = text.replace(/[^0-9.]/g, "");

    // Split the text into integer and decimal parts
    const parts = sanitizedText.split(".");
    const integerPart = parts[0];
    const decimalPart = parts[1];

    // Combine the integer part and up to 2 decimal places
    let formattedAmount = integerPart;
    if (decimalPart !== undefined) {
      formattedAmount += `.${decimalPart.slice(0, 2)}`;
    }

    setAmount(formattedAmount);
  };

  const roundToTwoDecimals = (number) => {
    return isNaN(number) ? "" : Math.floor(parseFloat(number) * 100) / 100;
  };

  const handleConfirm = async () => {
    try {
      const subcollectionId = await AsyncStorage.getItem("subcollectionId");
      if (subcollectionId) {
        const userDocRef = doc(firestore, "UserData", subcollectionId);
        const userDocSnapshot = await getDoc(userDocRef);

        if (userDocSnapshot.exists()) {
          const currentAmount = userData.Amount || 0;
          const currentPiggyBank = userData.PiggyBank || 0;

          const amountFormatted = roundToTwoDecimals(amount);

          const isValid = true;

          if (pin.length !== 4) {
            setCodeError(true);
            isValid = false;
          } else if (pin !== userData.pin) {
            setPinWrongError(true);
            isValid = false;
          }

          if (Number(amountFormatted) <= currentPiggyBank && isValid) {
            if (Number(amountFormatted) <= 0 || amountFormatted === "") {
              setSaldoZeroError(true);
            } else {
              const newAmount = currentAmount + Number(amountFormatted);
              const newAmountFormatted = roundToTwoDecimals(newAmount);
              const newPiggyBank = currentPiggyBank - Number(amountFormatted);
              const newPiggyBankFormatted = roundToTwoDecimals(newPiggyBank);

              await updateDoc(userDocRef, {
                Amount: newAmountFormatted,
                PiggyBank: newPiggyBankFormatted,
              });

              console.log(`Fundos Removidos: ${amountFormatted}`);
              navigation.navigate("PiggyBankScreen", {
                updatedBalance: newAmountFormatted,
              });
            }
          } else {
            console.log(
              "Valor removido excede o saldo disponível no Piggy Bank."
            );
            setSaldoError(true);
          }
        } else {
          console.log("Documento do usuário não encontrado.");
        }
      } else {
        console.log("subcollectionId não encontrado no AsyncStorage.");
      }
    } catch (error) {
      console.error("Erro ao confirmar a remoção de fundos:", error);
    }
  };

  const handleCancel = () => {
    navigation.navigate("PiggyBankScreen");
  };

  return (
    <View style={styles.container}>
      <View style={styles.balanceContainer}>
        <View style={styles.balanceItem}>
          <Text style={styles.label}>Saldo Contabilístico</Text>
          <Text style={styles.value}>
            {userData?.Amount || "0"}€
          </Text>
        </View>

        <View style={styles.balanceItem}>
          <Text style={styles.label}>Piggy Bank</Text>
          <View style={styles.piggyContainer}>
            <Text style={styles.value}>
              {userData?.PiggyBank || "0"}€
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.amountLabel}>Valor</Text>
      <TextInput
        style={styles.amountInput}
        placeholder="Insira o valor"
        placeholderTextColor="#FFFFFF"
        keyboardType="numeric"
        value={amount}
        onChangeText={handleAmountChange}
        maxLength={9}
      />

      {saldoError && (
        <Text style={styles.errorLabel}>
          Valor adicionado excede o saldo disponível.
        </Text>
      )}
      {saldoZeroError && (
        <Text style={styles.errorLabel}>Valor tem que ser maior que 0€.</Text>
      )}
      <TextInput
        style={styles.amountInput}
        placeholder="Pin de confirmação"
        placeholderTextColor="#FFFFFF"
        secureTextEntry={true}
        keyboardType="numeric"
        maxLength={4}
        value={pin}
        onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ""))}
      />
      {codeError && (
        <Text style={styles.errorLabel}>Pin tem de ter 4 digitos</Text>
      )}
      {pinWrongError && <Text style={styles.errorLabel}>Pin incorreto</Text>}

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
    justifyContent: "top",
    paddingTop: 100,
    alignItems: "center",
    backgroundColor: "#222",
  },
  balanceContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  balanceItem: {
    alignItems: "center",
    marginBottom: 10,
  },
  label: {
    color: "#fff",
    fontSize: 20,
  },
  value: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
  },
  amountLabel: {
    color: "#fff",
    fontSize: 24,
    marginBottom: 10,
  },
  amountInput: {
    backgroundColor: "#444",
    color: "#fff",
    height: 40,
    width: "80%",
    marginBottom: 20,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },
  confirmButton: {
    backgroundColor: "#34c759",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ff3b30",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  buttonIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  button: { width: "45%", marginBottom: 10, alignItems: "center" },
  icon: { width: 50, height: 50, marginBottom: 5 },
  errorLabel: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-center",
    marginLeft: 10,
    marginTop: 1,
    marginBottom: 20,
  },
});

export default RemoveFundsScreen;
