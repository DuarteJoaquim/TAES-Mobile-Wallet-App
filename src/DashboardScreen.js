import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View,Button,FlatList } from 'react-native';


const fakeTransactions = [
  { id: '1', sender: 'John Doe', phoneNumber: '+351912345678', amount: 50, date: '2023-11-15' },
  { id: '2', sender: 'Alice Smith', phoneNumber: '+351923456789', amount: 30, date: '2023-11-14' },
  { id: '3', sender: 'Bob Johnson', phoneNumber: '+351934567890', amount: 20, date: '2023-11-13' },
];
const DashboardScreen = ({ navigation }) => {
return(
  <View style={styles.container}>
  <View style={styles.balanceContainer}>
    <Text style={styles.balanceText}>Balance: $1000</Text>
  </View>

  <View style={styles.transactionsContainer}>
    <Text style={styles.transactionsTitle}>Recent Transactions:</Text>
    <FlatList
      data={fakeTransactions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.transactionItem}>
          <Text>{`Phone: ${item.phoneNumber}`}</Text>
          <Text>{`Amount: $${item.amount}`}</Text>
          <Text>{`Date: ${item.date}`}</Text>
        </View>
      )}
    />
  </View>

  <View style={styles.buttonsContainer}>
    <View style={styles.button}>
      <Button title="Piggy Bank" onPress={() => navigation.navigate('PiggyBank')} />
    </View>
    <View style={styles.button}>
      <Button title="Transactions" onPress={() => navigation.navigate('Transactions')} />
    </View>
    <View style={styles.button}>
      <Button title="Settings" onPress={() => navigation.navigate('Settings')} />
    </View>
  </View>
</View>
);
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  balanceContainer: {
    alignItems: 'center',
  },
  balanceText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  transactionsContainer: {
    flex: 2,
    marginBottom: 20,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  transactionItem: {
    marginBottom: 15,
    borderBottomWidth: 1,
    paddingBottom: 5,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    width: '30%',
  },
});
export default DashboardScreen;