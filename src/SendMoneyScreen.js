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

const SendMoneyScreen = ({ navigation }) => {
  const [receiverPhoneNumber, setReceiverPhoneNumber] = useState("");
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

  const validatePhoneNumber = () => {
    return receiverPhoneNumber.length === 9;
  };

  const handleCancel = () => {
    // Navigate to DashboardScreen
    navigation.navigate("DashboardScreen");
  };

  const handleAmountChange = (text) => {
    // Remove all non-numeric characters but accept a dot only, not a comma for only 2 decimal numbers
    if (!/[^0-9^.,]/.test(text)) {
      setAmount(text.replace(/,/g, "."));
    }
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

                // New code to handle the piggy bank
                const roundedUpAmount = Math.ceil(parseFloat(amount));
                const piggyBankAmount = roundedUpAmount - parseFloat(amount);

                const oldBalanceSender = senderAmount;
                const newBalanceSender = updatedSenderAmount;
                const oldBalanceReceiver = receiverAmount;
                const newBalanceReceiver = updatedReceiverAmount;  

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
                  Amount: updatedReceiverAmount,
                });

                const tableRef = collection(firestore, "Transactions");
                const docRef = await addDoc(tableRef, {
                  receiverPhoneNumber,
                  amount: amount,
                  senderPhoneNumber,
                  date: new Date(),
                  description: description,
                  old_balance_sender: oldBalanceSender,
                  new_balance_sender: newBalanceSender,
                  old_balance_receiver: oldBalanceReceiver,
                  new_balance_receiver: newBalanceReceiver,
                });

                console.log("Transaction was successful");
                const updatedBalance = updatedSenderAmount;
                navigation.navigate("DashboardScreen", { updatedBalance });
                setAmount("");
                setDescription("");
                setPin("");
                setReceiverPhoneNumber("");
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

      /*
      if (isValid) {
        try {
          const tableRef = collection(firestore, "Transactions");
          const docRef = await addDoc(tableRef, {
            receiverPhoneNumber,
            amount: amount,
            senderPhoneNumber,
            date: new Date(),
            description: description,
          });

          console.log("Document successfully added!");

          await AsyncStorage.setItem("phoneNumber", receiverPhoneNumber);
          await AsyncStorage.setItem("subcollectionId", docRef.id);

          // if pin is the same as the user's pin, which in the table UserData is stored as pin (not hashed) then it should create the transaction in the Transactions table with the values amount, date, description, receiverPhoneNumber and senderPhoneNumber (which is the user's phone number)
          // if pin is not the same as the user's pin, then it should not create the transaction in the Transactions table and it should show an error message saying that the pin is incorrect
          // if the user's phone number is not in the UserData table, then it should show an error message saying that the phone number is not registered
          // if the receiverPhoneNumber is not in the UserData table, then it should show an error message saying that the phone number is not registered
          // if the user's phone number is the same as the receiverPhoneNumber, then it should show an error message saying that the user cannot send money to himself
          // if the user's balance is less than the amount, then it should show an error message saying that the user does not have enough money to send
          // if the user's balance is greater than the amount, then it should create the transaction in the Transactions table with the values amount, date, description, receiverPhoneNumber and senderPhoneNumber (which is the user's phone number)
          // if the user's balance is greater than the amount, then it should subtract the amount from the user's balance in the UserData table
          // if the user's balance is greater than the amount, then it should add the amount to the receiver's balance in the UserData table
          // if the user's balance is greater than the amount, then it should show a message saying that the transaction was successful
          // if the user's balance is greater than the amount, then it should navigate back to the DashboardScreen
          // if the user's balance is greater than the amount, then it should clear the amount, description and pin fields
          // if the user's balance is greater than the amount, then it should clear the receiverPhoneNumber field
          // logic to handle all the above cases
          // implementation of the above logic
          
          // logic to retrieve the user pin from the UserData table
          
      
  

        } catch (error) {
          console.error("Error adding document: ", error);
        }
    } */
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
          keyboardType="numeric" // Enforce numeric keyboard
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
          multiline
          numberOfLines={4}
          maxLength={50}
          value={description}
          onChangeText={(text) => setDescription(text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Pin de confirmação"
          secureTextEntry={true}
          keyboardType="numeric"
          maxLength={4}
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ""))}
        />
      </View>
      {codeError && (
        <Text style={styles.errorLabel}>Pin tem de ter 3 digitos</Text>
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
