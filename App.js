import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import DashboardScreen from './src/DashboardScreen';
import WelcomeScreen from './src/WelcomeScreen';
import RegisterScreen from './src/RegisterScreen';
import SendMoneyScreen from './src/SendMoneyScreen';
import InsertPinScreen from './src/InsertPinScreen';
import PiggyBankScreen from './src/PiggyBankScreen';
import RemoveFundsScreen from './src/RemoveFundsScreen';
import AddFundsScreen from './src/AddFundsScreen';
import LoginScreen from './src/LoginScreen';
import TransactionsScreen from './src/TransactionsScreen';
import SettingsScreen from './src/SettingsScreen';
import ContactListScreen from './src/ContactListScreen';
import AddContactScreen from './src/AddContactScreen';
import { LogBox } from 'react-native';
import NotificationScreen from './src/NotificationScreen';


const Stack = createStackNavigator();



export default function App() {
  return (
    LogBox.ignoreAllLogs(),
    <NavigationContainer>
      <Stack.Navigator initialRouteName="WelcomeScreen">
        <Stack.Screen
          name="WelcomeScreen"
          component={WelcomeScreen}
          options={{headerShown: false}} // Hide the header for WelcomeScreen
        />
        <Stack.Screen
          name="RegisterScreen"
          component={RegisterScreen}
          options={{headerShown: false}} // Hide the header for RegisterScreen
        />
        <Stack.Screen
          name="DashboardScreen"
          component={DashboardScreen}
          options={{headerShown: false}} // Hide the header for DashboardScreen
        />
         <Stack.Screen
          name="SendMoneyScreen"
          component={SendMoneyScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
         <Stack.Screen
          name="InsertPinScreen"
          component={InsertPinScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
         <Stack.Screen
          name="PiggyBankScreen"
          component={PiggyBankScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
         <Stack.Screen
          name="AddFundsScreen"
          component={AddFundsScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
          <Stack.Screen
            name="RemoveFundsScreen"
            component={RemoveFundsScreen}
            options={{headerShown: false}} // Hide the header for SendMoneyScreen
          />
         <Stack.Screen
          name="LoginScreen"
          component={LoginScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
        <Stack.Screen
          name="TransactionsScreen"
          component={TransactionsScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
        <Stack.Screen
          name="SettingsScreen"
          component={SettingsScreen}
          options={{headerShown: false}} // Hide the header for SendMoneyScreen
        />
        <Stack.Screen
          name="ContactListScreen"
          component={ContactListScreen}
          options={{headerShown: false}} // Hide the header for RegisterScreen
        />
        <Stack.Screen
          name="AddContactScreen"
          component={AddContactScreen}
          options={{headerShown: false}} // Hide the header for RegisterScreen
        />
        <Stack.Screen
          name="NotificationScreen"
          component={NotificationScreen}
          options={{ headerShown: false }} // Hide the header for SendMoneyScreen
        />
       
      </Stack.Navigator>
    </NavigationContainer>
  );
}
