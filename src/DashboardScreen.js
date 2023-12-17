import React, { useState, useEffect } from "react";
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
import { useFocusEffect } from "@react-navigation/native";

// Import your image assets
import transactionsIcon from "../assets/transactionIcon.png";
import contactListIcon from "../assets/contactListIcon.png";
import piggyIcon from "../assets/piggyIcon.png";
import settingsIcon from "../assets/settingsIcon.png";
import notificationsIcon from "../assets/notificationsIcon.png";

const ExampleThree = ({ navigation, route }) => {
  const [tableHead, setTableHead] = useState([
    "Telemóvel",
    "Quantia",
    "Data",
    "Saldo Antigo",
    "Saldo Atual",
  ]);
  const [widthArr, setWidthArr] = useState([120, 80, 100, 100, 100]);
  const [balanceValue, setBalanceValue] = useState(null);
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

      // Set only the latest transaction to displayedTransactions
      setOriginalTransactions(sortedTransactions);
      setDisplayedTransactions([sortedTransactions[0]]); // Set only the latest transaction
      console.log("Latest Transaction loaded:", sortedTransactions[0]);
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
          const updatedBalance = route.params?.updatedBalance;

          if (updatedBalance !== undefined) {
            setBalanceValue(parseFloat(updatedBalance) || 0);
          } else {
            // Consulta ao Firestore para obter o valor do saldo
            const userDocRef = doc(firestore, "UserData", subcollectionId);
            const userDocSnapshot = await getDoc(userDocRef);

            if (userDocSnapshot.exists()) {
              const userData = userDocSnapshot.data();
              const userBalance = userData?.Amount || 0;
              console.log("Entrou no Firestore: " + userBalance);
              setBalanceValue(parseFloat(userBalance));
            } else {
              console.log("Documento do usuário não encontrado no Firestore.");
            }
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

  const renderTableData = () => {
    const renderedData = displayedTransactions.map((transaction) => {
      if (!transaction) {
        return []; // Return an empty array if transaction is undefined
      }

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
      <View style={styles.balanceContainer}>
        <Text style={styles.balanceLabel}>Saldo:</Text>
        <Text style={styles.balanceValue}>{`${balanceValue || 0} €`}</Text>
      </View>

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => navigation.navigate("SettingsScreen")}
      >
        <Image
          source={settingsIcon}
          style={[styles.icon, { width: 25, height: 25 }]}
        />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.notificationsButton}
        onPress={() => navigation.navigate("NotificationScreen")}
      >
        <Image
          source={notificationsIcon}
          style={[styles.icon, { width: 30, height: 30 }]}
        />
      </TouchableOpacity>

      <Text style={styles.label}>Ultima Transação</Text>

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
        style={styles.buttonTransactions}
        onPress={() => navigation.navigate("TransactionsScreen")}
      >
        <Text style={styles.buttonLabelTransactions}>
          Ver o Histórico de Transações
        </Text>
      </TouchableOpacity>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.navigate("PiggyBankScreen", {
              updatedBalance: balanceValue,
            })
          }
        >
          <Image source={piggyIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Piggy Bank</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            // Store balanceValue in AsyncStorage
            await AsyncStorage.setItem("balance", balanceValue.toString());
            // Navigate to SendMoneyScreen
            navigation.navigate("SendMoneyScreen");
          }}
        >
          <Image source={transactionsIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Enviar Dinheiro</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("ContactListScreen")}
        >
          <Image source={contactListIcon} style={styles.icon} />
          <Text style={styles.buttonLabel}>Lista Contactos</Text>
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
  label: { fontSize: 20, fontWeight: "bold", color: "#fff", marginBottom: 20 },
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
    fontSize: 25,
    fontWeight: "bold",
    color: "#fff",
    marginRight: 5,
    marginBottom: 40,
    marginTop: 50,
  },
  balanceValue: { fontSize: 25, color: "#fff", marginTop: 50 },
  settingsButton: {
    position: "absolute",
    top: 30,
    left: 30,
    alignItems: "center",
  },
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
  ScrollViewStyle: {
    maxHeight: 95,
    maxWidth: 300,
  },
  tableScrollView: {
    maxHeight: 95,
    maxWidth: 300,
  },
  buttonTransactions: {
    backgroundColor: "#636366",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 50,
    marginBottom: 180,
    alignSelf: "center",
  },
  notificationsButton: {
    position: "absolute",

    top: 30,

    right: 30,

    //backgroundColor: '#34c759', // Cor de fundo do botão

    zIndex: 1, // Garante que o botão esteja acima do conteúdo
  },

  buttonLabelTransactions: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default ExampleThree;
