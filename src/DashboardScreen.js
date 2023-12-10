import React, { Component } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Text,
} from "react-native";
import { Table, Row } from "react-native-table-component";
import {
  getDoc,
  doc,
  query,
  where,
  collection,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import firestore from "./firebase_setup/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import your image assets
import transactionsIcon from "../assets/transactionIcon.png";
import contactListIcon from "../assets/contactListIcon.png";
import piggyIcon from "../assets/piggyIcon.png";
import settingsIcon from "../assets/settingsIcon.png";

const fakeTransactions = [
  { id: "1", phoneNumber: "+351912345678", amount: 50, date: "2023-11-15" },
  { id: "2", phoneNumber: "+351923456789", amount: 30, date: "2023-11-14" },
  { id: "3", phoneNumber: "+351934567890", amount: 20, date: "2023-11-13" },
];

export default class ExampleThree extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableHead: ["Telemóvel", "Quantia", "Data"],
      widthArr: [160, 80, 100],
      balanceValue: null,
    };
  }

  async componentDidMount() {
    this.focusListener = this.props.navigation.addListener(
      "focus",
      async () => {
        const updatedBalance = this.props.route.params?.updatedBalance;
        if (updatedBalance !== undefined) {
          this.setState({ balanceValue: updatedBalance });
        }
      }
    );
    try {
      const subcollectionId = await AsyncStorage.getItem("subcollectionId");
      // Obter o phoneNumber do cliente logado
      const phoneNumber = await AsyncStorage.getItem("phoneNumber");
      this.setState({ phoneNumber: phoneNumber });

      console.log("subcollectionId:", subcollectionId);
      console.log("phoneNumber:", phoneNumber);

      // Consultar a coleção "Transactions" onde receiverPhoneNumber ou senderPhoneNumber é igual ao phoneNumber
      const transactionsCollectionRef = collection(firestore, "Transactions");
      const receivedTransactionsQuery = query(
        transactionsCollectionRef,
        where("receiverPhoneNumber", "==", phoneNumber)
      );
      const sentTransactionsQuery = query(
        transactionsCollectionRef,
        where("senderPhoneNumber", "==", phoneNumber)
      );

      // Obter as transações
      const receivedTransactionsSnapshot = await getDocs(
        receivedTransactionsQuery
      );
      const sentTransactionsSnapshot = await getDocs(sentTransactionsQuery);

      // Converter os snapshots de documentos em arrays de dados
      const receivedTransactions = receivedTransactionsSnapshot.docs.map(
        (doc) => doc.data()
      );
      const sentTransactions = sentTransactionsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        amount: -doc.data().amount,
      }));

      // Combinar as transações recebidas e enviadas
      const allTransactions = [...receivedTransactions, ...sentTransactions];

      // Atualizar o estado com as transações
      this.setState({ transactions: allTransactions });

      if (subcollectionId) {
        const userDocRef = doc(firestore, "UserData", subcollectionId);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          const balanceValue = userData.Amount || 0;
          this.setState({ balanceValue: balanceValue });
        }
      } else if (phoneNumber) {
        const userCollectionRef = collection(firestore, "UserData");
        const userQuery = query(
          userCollectionRef,
          where("phoneNumber", "==", phoneNumber)
        );
        const querySnapshot = await getDocs(userQuery);

        if (!querySnapshot.empty) {
          const docSnapshot = querySnapshot.docs[0];
          const userDocRef = doc(firestore, "UserData", docSnapshot.id);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const userData = userDoc.data();
            const balanceValue = userData.Amount || 0;
            this.setState({ balanceValue: balanceValue });
          }
        }
      } else {
        console.log("No user information found.");
      }
    } catch (error) {
      console.error("Error getting document:", error);
    }
  }

  render() {
    const state = this.state;
    const { phoneNumber } = this.state;
    let tableData = [];
    if (this.state.transactions) {
      tableData = this.state.transactions.map((transaction) => {
        const isSender = transaction.senderPhoneNumber === phoneNumber;
        const loggedInPhoneNumber = phoneNumber;

        // Determine the other participant's phone number
        const otherPhoneNumber = isSender
          ? transaction.receiverPhoneNumber
          : transaction.senderPhoneNumber;

        // If the sender is the logged-in user, show the receiver's phone number
        const displayPhoneNumber =
          isSender && loggedInPhoneNumber === transaction.senderPhoneNumber
            ? transaction.receiverPhoneNumber
            : otherPhoneNumber;

        console.log(otherPhoneNumber);
        console.log(loggedInPhoneNumber);
        // Show the appropriate sign based on whether the logged-in user is the sender
        const sign = isSender ? "-" : "+";
        const textColor = isSender ? "red" : "#00cc44";

        return [
          displayPhoneNumber || "N/A",
          <Text
            style={{ color: textColor, textAlign: "center" }}
          >{`${sign}${Math.abs(transaction.amount)} €`}</Text>,
          // Format date consistently
          Timestamp.fromMillis(transaction.date.seconds * 1000)
            .toDate()
            .toLocaleDateString(),
        ];
      });
    }

    const { navigation } = this.props;

    // Fake balance value
    const { balanceValue } = this.state;

    return (
      <View style={styles.container}>
        {/* Balance */}
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Balance:</Text>
          <Text style={styles.balanceValue}>{`${balanceValue || 0} €`}</Text>
        </View>

        {/* Settings Button */}
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate("Settings")}
        >
          <Image
            source={settingsIcon}
            style={[styles.icon, { width: 25, height: 25 }]}
          />
        </TouchableOpacity>

        {/* Label */}
        <Text style={styles.label}>Transactions</Text>

        {/* Table */}
        <ScrollView horizontal={true}>
          <View>
            <Table borderStyle={{ borderWidth: 1, borderColor: "#444" }}>
              <Row
                data={state.tableHead}
                widthArr={state.widthArr}
                style={styles.header}
                textStyle={styles.headerText}
              />
            </Table>
            <ScrollView style={styles.dataWrapper}>
              <Table borderStyle={{ borderWidth: 1, borderColor: "#444" }}>
                {tableData.map((rowData, index) => (
                  <Row
                    key={index}
                    data={rowData}
                    widthArr={state.widthArr}
                    style={[
                      styles.row,
                      index % 2 && { backgroundColor: "#333" },
                    ]}
                    textStyle={styles.text}
                  />
                ))}
              </Table>
            </ScrollView>
          </View>
        </ScrollView>

        {/* Other Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate("PiggyBankScreen")}
          >
            <Image source={piggyIcon} style={styles.icon} />
            <Text style={styles.buttonLabel}>Piggy Bank</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate("SendMoneyScreen")}
          >
            <Image source={transactionsIcon} style={styles.icon} />
            <Text style={styles.buttonLabel}>Enviar Dinheiro</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate("SettingsScreen")}
          >
            <Image source={contactListIcon} style={styles.icon} />
            <Text style={styles.buttonLabel}>Lista Contactos</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 30,
    backgroundColor: "#222",
    alignItems: "center",
  },
  label: { fontSize: 20, fontWeight: "bold", color: "#fff", marginBottom: 10 },
  header: { height: 50, backgroundColor: "#333" },
  headerText: { textAlign: "center", fontWeight: "bold", color: "#fff" },
  text: { textAlign: "center", fontWeight: "100", color: "#fff" },
  dataWrapper: { marginTop: -1 },
  row: { height: 40, backgroundColor: "#444" },
  buttonsContainer: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: { width: "30%", marginBottom: 10, alignItems: "center" },
  icon: { width: 50, height: 50, marginBottom: 5 },
  buttonLabel: { color: "#fff", textAlign: "center", numberOfLines: 1 },
  balanceContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "left",
    marginBottom: 50,
  },
  balanceLabel: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginRight: 5,
  },
  balanceValue: { fontSize: 20, color: "#fff" },
  settingsButton: {
    position: "absolute",
    top: 30,
    left: 30,
    alignItems: "center",
  },
});
