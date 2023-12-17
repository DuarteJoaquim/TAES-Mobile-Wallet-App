import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collection,
  addDoc,
  query,
  getDocs,
  where,
  doc,
  updateDoc,
} from "firebase/firestore"; // Add these imports
import firestore from "./firebase_setup/firebase";

// Import your image assets
import sendMoneyIcon from "../assets/transactionIcon.png";
import cancelIcon from "../assets/cancelIcon.png";

const SendMoneyScreen = ({ navigation, route }) => {
  const [receiverPhoneNumber, setReceiverPhoneNumber] = useState(
      route.params?.receiverPhoneNumber || ""
  );
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [pin, setPin] = useState("");
  const [receiverPhoneNumberError, setReceiverPhoneNumberError] =
    useState(false);
  const [phoneNumberError, setPhoneNumberError] = useState(false);
  const [amountError, setAmountError] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [pinWrongError, setPinWrongError] = useState(false);
  const [phoneSameError, setPhoneSameError] = useState(false);


  const addNotification = async (amount, receiverNumber, SendingNumber , description) => {
    try {
      const notificationData = {
        title: "TRANSFERÊNCIA",
        message: `Transferência recebida: ${amount}€\nde: ${SendingNumber}`,
        description: description,
        readed: false,
        date: new Date(),
        phoneNumberWhoReceived: receiverNumber,
      };

      const notificationsRef = collection(firestore, "notifications");
      await addDoc(notificationsRef, notificationData);
    } catch (error) {
      console.error("Error adding notification:", error);
    }
  };

  const validatePhoneNumber = () => {
    return receiverPhoneNumber.length === 9;
  };

  const handleCancel = () => {
    // Navigate to DashboardScreen
    navigation.navigate("DashboardScreen");
  };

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

  const handleSubmit = async () => {
    let isValid = true;
    let phoneNumberExists = false;

    if (!validatePhoneNumber()) {
      setReceiverPhoneNumberError(true);
      isValid = false;
    }

    const userCollectionRef = collection(firestore, "UserData");

    const senderPhoneNumber = await AsyncStorage.getItem("phoneNumber");
    const userPin = await AsyncStorage.getItem("pin");
    const userBalance = parseFloat(await AsyncStorage.getItem("balance"));

    try {
      const userQuery = query(
        userCollectionRef,
        where("phoneNumber", "==", receiverPhoneNumber)
      );
      const querySnapshot = await getDocs(userQuery);

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.phoneNumber === receiverPhoneNumber) {
          phoneNumberExists = true;
        }
      });

      if (!phoneNumberExists) {
        setPhoneNumberError(true);
        isValid = false;
      }

      if (pin !== userPin) {
        setPinWrongError(true);
        isValid = false;
      }

      if (pin.length !== 4) {
        setCodeError(true);
        isValid = false;
      }

      if (
        parseFloat(amount) > userBalance ||
        isNaN(parseFloat(amount)) ||
        parseFloat(amount) <= 0
      ) {
        setAmountError(true);
        isValid = false;
        console.log("User balance:", userBalance);
        console.log("Amount:", amount);
        console.log("User does not have enough money to send");
      }

      if (pin === userPin && isValid) {
        if (senderPhoneNumber === receiverPhoneNumber) {
          setPhoneSameError(true);
          console.log("User cannot send money to himself");
        } else {
          // Get the subcollectionId for the sender
          const senderQuery = query(
            userCollectionRef,
            where("phoneNumber", "==", senderPhoneNumber)
          );
          const senderSnapshot = await getDocs(senderQuery);

          if (!senderSnapshot.empty) {
            const senderDoc = senderSnapshot.docs[0];
            const senderSubcollectionId = senderDoc.id;
            const senderAmount = senderDoc.data().Amount;

            // Get the subcollectionId for the receiver
            const receiverQuery = query(
              userCollectionRef,
              where("phoneNumber", "==", receiverPhoneNumber)
            );
            const receiverSnapshot = await getDocs(receiverQuery);

            if (!receiverSnapshot.empty) {
              const receiverDoc = receiverSnapshot.docs[0];
              const receiverSubcollectionId = receiverDoc.id;
              const receiverAmount = receiverDoc.data().Amount;
              console.log(senderAmount);
              console.log(receiverAmount);
              // Check if senderAmount and receiverAmount are valid numbers
              if (!isNaN(senderAmount) && !isNaN(receiverAmount)) {
                const updatedSenderAmount = senderAmount - parseFloat(amount);
                const updatedReceiverAmount =
                  receiverAmount + parseFloat(amount);

                const roundedAmount =
                  Math.floor(parseFloat(amount) * 100) / 100;
                console.log("Amount:", amount);
                console.log("Rounded amount:", roundedAmount);

                // New code to handle the piggy bank
                const roundedUpAmount = Math.ceil(parseFloat(amount));
                const piggyBankAmount = roundedUpAmount - parseFloat(amount);

                const oldBalanceSender = senderAmount;
                const newBalanceSender = updatedSenderAmount;
                const oldBalanceReceiver = receiverAmount;
                const newBalanceReceiver = updatedReceiverAmount;

                const updatedSenderAmountFormatted = roundToTwoDecimals(updatedSenderAmount);
                const updatedReceiverAmountFormatted = roundToTwoDecimals(updatedReceiverAmount);

                const oldBalanceSenderFormatted =
                  roundToTwoDecimals(oldBalanceSender);
                const newBalanceSenderFormatted =
                  roundToTwoDecimals(newBalanceSender);
                const oldBalanceReceiverFormatted =
                  roundToTwoDecimals(oldBalanceReceiver);
                const newBalanceReceiverFormatted =
                  roundToTwoDecimals(newBalanceReceiver);

                const senderDocRef = doc(
                  userCollectionRef,
                  senderSubcollectionId
                );
                await updateDoc(senderDocRef, {
                  Amount: updatedSenderAmount,
                });

                // Update user's piggy bank
                const userQuery = query(
                  userCollectionRef,
                  where("phoneNumber", "==", senderPhoneNumber)
                );
                const userSnapshot = await getDocs(userQuery);
                if (!userSnapshot.empty) {
                  const userDoc = userSnapshot.docs[0];
                  const userSubcollectionId = userDoc.id;
                  const userPiggyBank = userDoc.data().PiggyBank;

                  // Round to 2 decimal places
                  const updatedPiggyBank = parseFloat(
                    (userPiggyBank + piggyBankAmount).toFixed(2)
                  );

                  const userDocRef = doc(
                    userCollectionRef,
                    userSubcollectionId
                  );
                  await updateDoc(userDocRef, {
                    PiggyBank: updatedPiggyBank,
                  });
                }

                const receiverDocRef = doc(
                  userCollectionRef,
                  receiverSubcollectionId
                );
                await updateDoc(receiverDocRef, {
                  Amount: updatedReceiverAmountFormatted,
                });

                const tableRef = collection(firestore, "Transactions");
                const docRef = await addDoc(tableRef, {
                  receiverPhoneNumber,
                  amount: roundedAmount,
                  senderPhoneNumber,
                  date: new Date(),
                  description: description,
                  old_balance_sender: oldBalanceSenderFormatted,
                  new_balance_sender: newBalanceSenderFormatted,
                  old_balance_receiver: oldBalanceReceiverFormatted,
                  new_balance_receiver: newBalanceReceiverFormatted,
                });

                console.log("Transaction was successful");
                const updatedBalance = updatedSenderAmountFormatted;
                navigation.navigate("DashboardScreen", { updatedBalance });
                setAmount("");
                setDescription("");
                setPin("");
                setReceiverPhoneNumber("");

                addNotification(amount, receiverPhoneNumber, senderPhoneNumber, description);
              } else {
                console.log("Invalid senderAmount or receiverAmount");
              }
            } else {
              console.log("Receiver document not found");
            }
          } else {
            console.log("Sender document not found");
          }
        }
      } else {
        console.log("Pin is incorrect");
      }

     
    } catch (error) {
      console.error("Error querying document:", error);
    }
  };

  const handleReceiverPhoneNumberChange = (text) => {
    setReceiverPhoneNumber(text.replace(/[^0-9]/g, ""));
    setReceiverPhoneNumberError(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Enviar Dinheiro</Text>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nº Telemovel"
          placeholderTextColor="#FFFFFF"
          keyboardType="numeric"
          value={receiverPhoneNumber}
          onChangeText={handleReceiverPhoneNumberChange}
          maxLength={9}
        />
        {receiverPhoneNumberError && (
          <Text style={styles.errorLabel}>Telemóvel tem de ter 9 digitos</Text>
        )}
        {phoneNumberError && (
          <Text style={styles.errorLabel}>Telemóvel não tem VCard</Text>
        )}
        {phoneSameError && (
          <Text style={styles.errorLabel}>
            Não pode enviar dinheiro para si mesmo
          </Text>
        )}

        <TextInput
          style={styles.input}
          placeholder="Quantia"
          placeholderTextColor="#FFFFFF"
          inputMode="numeric"
          value={amount}
          onChangeText={handleAmountChange}
          maxLength={9}
        />

        {amountError && (
          <Text style={styles.errorLabel}>Quantia não está válida</Text>
        )}

        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Descrição"
          placeholderTextColor="#FFFFFF"
          multiline
          numberOfLines={4}
          maxLength={50}
          value={description}
          onChangeText={(text) => setDescription(text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Pin de confirmação"
          placeholderTextColor="#FFFFFF"
          secureTextEntry={true}
          keyboardType="numeric"
          maxLength={4}
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ""))}
        />
      </View>
      {codeError && (
        <Text style={styles.errorLabel}>Pin tem de ter 4 digitos</Text>
      )}
      {pinWrongError && <Text style={styles.errorLabel}>Pin incorreto</Text>}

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
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#222",
    alignItems: "center",
  },
  label: { fontSize: 30, fontWeight: "bold", color: "#fff", marginBottom: 30 },
  formContainer: { width: "80%" },
  input: {
    backgroundColor: "#444",
    color: "#fff",
    height: 40,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  descriptionInput: { height: 80, paddingTop: 10 }, // Adjust paddingTop as needed
  buttonsContainer: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    width: "60%",
  },
  button: { width: "45%", marginBottom: 10, alignItems: "center" },
  icon: { width: 50, height: 50, marginBottom: 5 },
  buttonLabel: { color: "#fff", textAlign: "center", numberOfLines: 1 },
  errorLabel: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-center",
    marginLeft: 10,
    marginTop: 1,
  },
});

export default SendMoneyScreen;