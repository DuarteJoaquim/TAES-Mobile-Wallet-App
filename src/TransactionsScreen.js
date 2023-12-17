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
import { TextInput } from "react-native-gesture-handler";
import DatePicker from "react-native-modern-datepicker";
import { parse, isValid  } from 'date-fns';
import moment from 'moment';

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
  const [sortDescendingType, setSortDescendingType] = useState(true);
  const [transactionType, setTransactionType] = useState(null);
  const [initialDate, setInitialDate] = useState("");
  const [finalDate, setFinalDate] = useState("");
  const [showDatePickers, setShowDatePickers] = useState(false);
  const [showDatePickerInitial, setShowDatePickerInitial] = useState(false);
  const [showDatePickerFinal, setShowDatePickerFinal] = useState(false);
  const [initialDateLabel, setInitialDateLabel] = useState("Data Inicial");
  const [finalDateLabel, setFinalDateLabel] = useState("Data Final");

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

  const resetDateFilters = () => {
    setInitialDate("");
    setFinalDate("");
    setInitialDateLabel("Data Inicial");
    setFinalDateLabel("Data Final");
  };

  const sortTransactionsByTypeEverything = () => {
    resetDateFilters();
    let sortedTransactions = [...originalTransactions];

    // Reverse the order if sortDescendingAmount is true
    if (sortDescendingAmount) {
      sortedTransactions.reverse();
    }

    setDisplayedTransactions(sortedTransactions);
    setTransactionType("everything");
    setSortDescendingDate(true);
  };

  const sortTransactionsByTypeDebit = () => {
    resetDateFilters();
    const sortedTransactions = [...originalTransactions].filter(
      (transaction) => transaction.senderPhoneNumber === phoneNumber
    );

    // Reverse the order if sortDescendingAmount is true
    if (sortDescendingAmount) {
      sortedTransactions.reverse();
    }

    setDisplayedTransactions(sortedTransactions);
    setTransactionType("debit");
    setSortDescendingDate(true);
  };

  const sortTransactionsByTypeCredit = () => {
    resetDateFilters();
    const sortedTransactions = [...originalTransactions].filter(
      (transaction) => transaction.receiverPhoneNumber === phoneNumber
    );

    // Reverse the order if sortDescendingAmount is true
    if (sortDescendingAmount) {
      sortedTransactions.reverse();
    }

    setDisplayedTransactions(sortedTransactions);
    setTransactionType("credit");
    setSortDescendingDate(true);
  };

  const sortTransactionsBySpecificDateInitial = () => {
    setShowDatePickers(!showDatePickers);
    setShowDatePickerInitial(!showDatePickerInitial);
    setShowDatePickerFinal(false); // Close the final date picker when opening the initial date picker
  };

  const sortTransactionsBySpecificDateFinal = () => {
    setShowDatePickers(!showDatePickers);
    setShowDatePickerFinal(!showDatePickerFinal);
    setShowDatePickerInitial(false); // Close the initial date picker when opening the final date picker
  };

  const handleDateChange = (text, type) => {
    console.log("Data selecionada (input):", text);
    console.log("Tipo de data:", type);
  
    // Update the state based on the input type
    if (type === "initial") {
      setInitialDate(text);
      setInitialDateLabel(text);
    } else {
      setFinalDate(text);
      setFinalDateLabel(text);
    }
  
    // Explicitly parse the selected date using moment.js
    const selectedDate = moment(text, 'YYYY-MM-DD');
  
    // Log the parsed date and its validity
    console.log("Data validada:", selectedDate.isValid());
    console.log("Data é válida:", selectedDate.format());
  
    // Filter the transactions by the date range selected by the user and update the displayedTransactions state
    const filteredTransactions = originalTransactions.filter((transaction) => {
      const transactionDate = moment(transaction.date.seconds * 1000);
  
      if (type === "initial") {
        return (
          transactionDate.isSameOrAfter(selectedDate) &&
          transactionDate.isSameOrBefore(moment(finalDate, 'YYYY-MM-DD'))
        );
      } else {
        return (
          transactionDate.isSameOrAfter(moment(initialDate, 'YYYY-MM-DD')) &&
          transactionDate.isSameOrBefore(selectedDate)
        );
      }
    });
  
    // Use the filteredTransactions to update the displayedTransactions state
    setDisplayedTransactions(filteredTransactions);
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
      <View style={styles.buttonTableContainerOrders}>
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
      </View>
      <View style={styles.buttonTableContainer}>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByTypeEverything}
        >
          <Text style={styles.buttonLabelTable}>Mostrar Tudo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByTypeCredit}
        >
          <Text style={styles.buttonLabelTable}>Mostrar Créditos</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByTypeDebit}
        >
          <Text style={styles.buttonLabelTable}>Mostrar Débitos</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.buttonTableContainerFilterData}>
        <Text style={styles.labelFilterDate}>Filtrar por data:</Text>
      </View>
      <View style={styles.buttonTableContainerFilterDataPickers}>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsBySpecificDateInitial}
        >
          <Text style={styles.buttonLabelTableData}>Escolher Data Inicial</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsBySpecificDateFinal}
        >
          <Text style={styles.buttonLabelTableData}>Escolher Data Final</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.buttonTableContainerFilterDataPickersReset}>
      <TouchableOpacity
          style={styles.buttonTable}
          onPress={sortTransactionsByTypeEverything}
        >
          <Text style={styles.buttonLabelTableData}>Reset Datas</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.buttonTableContainerFilterDataPickersLabels}>
        <Text style={styles.buttonLabelTableDataText}>{initialDateLabel}</Text>
        <Text style={styles.buttonLabelTableDataText}>{finalDateLabel}</Text>
      </View>
      {showDatePickers && (
        <View style={styles.buttonTableContainerPickers}>
          {showDatePickerInitial && (
            <DatePicker
              style={styles.datePicker}
              placeholder="Data Inicial"
              mode="date"
              format="DD/MM/YYYY"
              onDateChange={(date) => {
                handleDateChange(date, "initial");
                // Close the date picker when a date is chosen
                setShowDatePickers(false);
                setShowDatePickerInitial(false);
              }}
              onClose={() => {
                // Close the date picker when the user manually closes it
                setShowDatePickers(false);
                setShowDatePickerInitial(false);
              }}
            />
          )}
          {showDatePickerFinal && (
            <DatePicker
              style={styles.datePicker}
              placeholder="Data Final"
              mode="date"
              format="DD/MM/YYYY"
              onDateChange={(date) => {
                handleDateChange(date, "final");
                // Close the date picker when a date is chosen
                setShowDatePickers(false);
                setShowDatePickerFinal(false);
              }}
              onClose={() => {
                // Close the date picker when the user manually closes it
                setShowDatePickers(false);
                setShowDatePickerFinal(false);
              }}
            />
          )}
        </View>
      )}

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
      <View style={styles.buttonBack}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("DashboardScreen")}
        >
          <Text style={styles.buttonLabel}>Voltar</Text>
        </TouchableOpacity>
      </View>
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
  label: { fontSize: 30, fontWeight: "bold", color: "#fff", marginBottom: 10 },
  labelFilterDate: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  header: { height: 50, backgroundColor: "#333" },
  headerText: { textAlign: "center", fontWeight: "bold", color: "#fff" },
  text: { textAlign: "center", fontWeight: "100", color: "#fff" },
  dataWrapper: { marginTop: -1 },
  row: { height: 40, backgroundColor: "#444" },
  buttonTableContainer: {
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 10,
    padding: 10,
  },
  buttonTableContainerPickers: {
    height: 350,
    width: 300,
    marginBottom: 10,
    padding: 10,
    alignItems: "center", // Center the content horizontally
    justifyContent: "center", // Center the content vertically
  },

  buttonTableContainerOrders: {
    flexDirection: "row",
    marginTop: 20,
  },
  buttonTableContainerFilterData: {
    flexDirection: "row",
  },
  buttonTableContainerFilterDataPickers: {
    flexDirection: "row",
  },
  buttonTableContainerFilterDataPickersLabels: {
    flexDirection: "row",
    marginBottom: 30,
  },
  buttonTableContainerFilterDataPickersReset: {
    flexDirection: "row",
    marginBottom: 15,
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
    marginHorizontal: 10,
  },
  buttonLabelTableData: {
    color: "#fff",
    textAlign: "center",
    width: 150,
  },
  buttonLabelTableDataText: {
    color: "#fff",
    textAlign: "center",
    //add a white border
    borderWidth: 1,
    borderColor: "#fff",
    // add a good padding
    padding: 10,
    // make the buttons separated
    marginHorizontal: 10,
    width: 150,
  },
  tableScrollView: {
    maxHeight: 300,
    width: "100%", // Adjusted width to take the full width of the screen
  },

  tableContainer: {
    maxHeight: 300,
    width: "100%", // Adjusted width to take the full width of the screen
  },
  button: {
    position: "absolute",
    bottom: 20,
    backgroundColor: "#636366",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginHorizontal: 40,
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    alignSelf: "center",
  },
  input: {
    backgroundColor: "#444",
    color: "#fff",
    height: 40,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    width: 150,
    marginHorizontal: 10,
    textAlign: "center",
  },
  buttonBack: {
    backgroundColor: "#636366",
    alignSelf: "center",
    marginTop: 100,
    borderRadius: 8,
    width: 200,
  },
  datePicker: {
    backgroundColor: "#fff",
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginHorizontal: 10,
    textAlign: "center",
    height: 300,
    // Add your custom styles here
    // For example:
    // borderWidth: 1,
    // borderColor: "#ccc",
  },
});

export default TransactionsScreen;