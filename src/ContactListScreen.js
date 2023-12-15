import React, { Component } from 'react';
import { StyleSheet, View, ScrollView, Image, TouchableOpacity, Text } from 'react-native';
import { Table, Row } from 'react-native-table-component';
import { getDoc, doc } from 'firebase/firestore';
import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';


// Import your image assets
import addContactIcon from '../assets/addContactIcon.png';
import returnIcon from '../assets/returnIcon.png';
import settingsIcon from '../assets/settingsIcon.png';


const contacts = [
    { id: '1', sender: 'John Doe', phoneNumber: '+351912345678' },
    { id: '2', sender: 'Alice Smith', phoneNumber: '+351923456789' },
    { id: '3', sender: 'Bob Johnson', phoneNumber: '+351934567890' },
];

export default class ExampleThree extends Component {
    constructor(props) {
        super(props);
        this.state = {
            tableHead: ['Name', 'Phone number'],
            widthArr: [120, 160],
        };
    }

    render() {
        const state = this.state;
        const tableData = contacts.map((transaction) => [
            transaction.sender,
            transaction.phoneNumber,
        ]);

        const { navigation } = this.props;

        return (
            <View style={styles.container}>
                {/* Settings Button */}
                <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('Settings')}>
                    <Image source={settingsIcon} style={[styles.icon, { width: 25, height: 25 }]} />
                </TouchableOpacity>

                {/* Label */}
                <Text style={styles.label}>Contact List</Text>

                {/* Table */}
                <ScrollView horizontal={true}>
                    <View>
                        <Table borderStyle={{ borderWidth: 1, borderColor: '#444' }}>
                            <Row data={state.tableHead} widthArr={state.widthArr} style={styles.header} textStyle={styles.headerText} />
                        </Table>
                        <ScrollView style={styles.dataWrapper}>
                            <Table borderStyle={{ borderWidth: 1, borderColor: '#444' }}>
                                {tableData.map((rowData, index) => (
                                    <Row
                                        key={index}
                                        data={rowData}
                                        widthArr={state.widthArr}
                                        style={[styles.row, index % 2 && { backgroundColor: '#333' }]}
                                        textStyle={styles.text}
                                    />
                                ))}
                            </Table>
                        </ScrollView>
                    </View>
                </ScrollView>

                {/* Other Buttons */}
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddContactScreen')}>
                        <Image source={addContactIcon} style={styles.icon} />
                        <Text style={styles.buttonLabel}>Adicionar Contacto</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('DashboardScreen')}>
                        <Image source={returnIcon} style={styles.icon} />
                        <Text style={styles.buttonLabel}>Voltar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, paddingTop: 30, backgroundColor: '#222', alignItems: 'center' },
    label: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
    header: { height: 50, backgroundColor: '#333' },
    headerText: { textAlign: 'center', fontWeight: 'bold', color: '#fff' },
    text: { textAlign: 'center', fontWeight: '100', color: '#fff' },
    dataWrapper: { marginTop: -1 },
    row: { height: 40, backgroundColor: '#444' },
    buttonsContainer: { marginTop: 20, flexDirection: 'row', justifyContent: 'space-between' },
    button: { width: '30%', marginBottom: 10, alignItems: 'center' },
    icon: { width: 50, height: 50, marginBottom: 5 },
    buttonLabel: { color: '#fff', textAlign: 'center', numberOfLines: 1 },
    balanceContainer: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'left', marginBottom: 50 },
    balanceLabel: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginRight: 5 },
    balanceValue: { fontSize: 20, color: '#fff' },
    settingsButton: { position: 'absolute', top: 30, left: 30, alignItems: 'center' },
});
