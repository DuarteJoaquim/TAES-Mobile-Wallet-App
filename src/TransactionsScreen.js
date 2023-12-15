import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Text,
} from "react-native";

import { Table, Row } from "react-native-table-component";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import firestore from "./firebase_setup/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { getDoc, doc } from "firebase/firestore";
import { query, where } from "firebase/firestore";

const TransactionsScreen = ({ navigation, route }) => {
  const [tableHead, setTableHead] = useState([
    "Telemóvel",
    "Quantia",
    "Data",
    "Saldo Antigo",
    "Saldo Atual",
  ]);
  const [widthArr, setWidthArr] = useState([120, 80, 100, 100, 100]);
  const [sortDescendingDate, setSortDescendingDate] = useState(true);
  const [sortDescendingAmount, setSortDescendingAmount] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [originalTransactions, setOriginalTransactions] = useState([]);
  const [displayedTransactions, setDisplayedTransactions] = useState([]);

  const updateTable = async () => {
    try {
      const subcollectionId = await AsyncStorage.getItem("subcollectionId");
      const userPhoneNumber = await AsyncStorage.getItem("phoneNumber");

      setPhoneNumber(userPhoneNumber);

      const transactionsCollectionRef = collection(firestore, "Transactions");
      const receivedTransactionsQuery = query(
        transactionsCollectionRef,
        where("receiverPhoneNumber", "==", userPhoneNumber)
      );
      const sentTransactionsQuery = query(
        transactionsCollectionRef,
        where("senderPhoneNumber", "==", userPhoneNumber)
      );

      const receivedTransactionsSnapshot = await getDocs(
        receivedTransactionsQuery
      );
      const sentTransactionsSnapshot = await getDocs(sentTransactionsQuery);

      const receivedTransactions = receivedTransactionsSnapshot.docs.map(
        (doc) => doc.data()
      );
      const sentTransactions = sentTransactionsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        amount: -doc.data().amount,
      }));

      const allTransactions = [...receivedTransactions, ...sentTransactions];

      // Ordenar por data mais recente
      const sortedTransactions = allTransactions.sort(
        (a, b) => b.date.seconds - a.date.seconds
      );

      setOriginalTransactions(sortedTransactions);
      setDisplayedTransactions(sortedTransactions.slice());
      console.log("Transactions loaded:", sortedTransactions);
    } catch (error) {
      console.error("Error getting document:", error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const fetchData = async () => {
        try {
          const subcollectionId = await AsyncStorage.getItem("subcollectionId");
          const userPhoneNumber = await AsyncStorage.getItem("phoneNumber");
          // Remove the line below
          // const updatedBalance = route.params?.updatedBalance;

          // Remove the condition below
          // if (updatedBalance !== undefined) {
          //   setBalanceValue(parseFloat(updatedBalance) || 0);
          // } else {
          const userDocRef = doc(firestore, "UserData", subcollectionId);
          const userDocSnapshot = await getDoc(userDocRef);

          if (userDocSnapshot.exists()) {
            const userData = userDocSnapshot.data();
            // Remove the line below
            // const userBalance = userData?.Amount || 0;
            // Remove the line below
            // setBalanceValue(parseFloat(userBalance));
          } else {
            console.log("User document not found in Firestore.");
          }

          setPhoneNumber(userPhoneNumber);
          updateTable();
        } catch (error) {
          console.error("Error getting document:", error);
        }
      };

      fetchData();
    }, [route.params?.updatedBalance])
  );

  const sortTransactionsByDate = () => {
    const sortedTransactions = [...displayedTransactions].sort(
      (a, b) =>
        (sortDescendingDate ? 1 : -1) * (a.date.seconds - b.date.seconds)
    );

    setDisplayedTransactions(sortedTransactions);
    setSortDescendingDate(!sortDescendingDate);
    setSortDescendingAmount(true);
  };

  const sortTransactionsByAmount = () => {
    const sortedTransactions = [...displayedTransactions].sort(
      (a, b) => (sortDescendingAmount ? -1 : 1) * (a.amount - b.amount)
    );

    setDisplayedTransactions(sortedTransactions);
    setSortDescendingAmount(!sortDescendingAmount);
    setSortDescendingDate(true);
  };

  const sortTransactionsByType = () => {
    const sortedTransactions = [...displayedTransactions].filter(
      (transaction) => {
        // Toggle between credit and debit transactions
        return sortDescendingType
          ? transaction.amount < 0 // Show debit transactions
          : transaction.amount >= 0; // Show credit transactions
      }
    );

    setDisplayedTransactions(sortedTransactions);
    setSortDescendingType(!sortDescendingType);
    setSortDescendingAmount(true);
    setSortDescendingDate(true);
  };



  const renderTableData = () => {
    const renderedData = displayedTransactions.map((transaction) => {
      const isSender = transaction.senderPhoneNumber === phoneNumber;
      const loggedInPhoneNumber = phoneNumber;

      const otherPhoneNumber = isSender
        ? transaction.receiverPhoneNumber
        : transaction.senderPhoneNumber;

      const displayPhoneNumber =
        isSender && loggedInPhoneNumber === transaction.senderPhoneNumber
          ? transaction.receiverPhoneNumber
          : otherPhoneNumber;

      const sign = isSender ? "-" : "+";
      const textColor = isSender ? "red" : "#00cc44";

      // Corrected the variables for Saldo Antigo and Saldo Atual
      const saldoAntigo = isSender
        ? transaction.old_balance_sender
        : transaction.old_balance_receiver;

      const saldoAtual = isSender
        ? transaction.new_balance_sender
        : transaction.new_balance_receiver;

      return [
        displayPhoneNumber || "N/A",
        <Text style={{ color: textColor, textAlign: "center" }}>
          {`${sign}${Math.abs(transaction.amount)} €`}
        </Text>,
        Timestamp.fromMillis(transaction.date.seconds * 1000)
          .toDate()
          .toLocaleDateString(),
        <Text style={{ color: "#fff", textAlign: "center" }}>
          {`${saldoAntigo !== undefined ? saldoAntigo : "N/A"} €`}
        </Text>,
        <Text style={{ color: "#fff", textAlign: "center" }}>
          {`${saldoAtual !== undefined ? saldoAtual : "N/A"} €`}
        </Text>,
      ];
    });

    return renderedData;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Transações</Text>
      <View style={styles.buttonTableContainer}>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByAmount}
        >
          <Text style={styles.buttonLabelTable}>Ordenar por quantia</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByDate}
        >
          <Text style={styles.buttonLabelTable}>Ordenar por data</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByType}
        >
          <Text style={styles.buttonLabelTable}>Ordenar por tipo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal={true} style={styles.tableScrollView}>
        <ScrollView style={styles.tableContainer}>
          <Table borderStyle={{ borderWidth: 1, borderColor: "#444" }}>
            <Row
              data={tableHead}
              widthArr={widthArr}
              style={styles.header}
              textStyle={styles.headerText}
            />
          </Table>
          <ScrollView style={styles.dataWrapper}>
            <Table borderStyle={{ borderWidth: 1, borderColor: "#444" }}>
              {renderTableData().map((rowData, index) => (
                <Row
                  key={index}
                  data={rowData}
                  widthArr={widthArr}
                  style={[styles.row, index % 2 && { backgroundColor: "#333" }]}
                  textStyle={styles.text}
                />
              ))}
            </Table>
          </ScrollView>
        </ScrollView>
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("DashboardScreen")}
      >
        <Text style={styles.buttonLabel}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
};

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
  buttonTableContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 30,
  },
  buttonTable: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 5,
    marginTop: 5,
  },
  buttonLabelTable: {
    color: "#fff",
    textAlign: "center",
  },
  tableScrollView: {
    maxHeight: 380,
    width: "100%", // Adjusted width to take the full width of the screen
  },

  tableContainer: {
    maxHeight: 380,
    width: "100%", // Adjusted width to take the full width of the screen
  },
  button: {
    position: "absolute",
    bottom: 20,
    backgroundColor: "#636366",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default TransactionsScreen;
