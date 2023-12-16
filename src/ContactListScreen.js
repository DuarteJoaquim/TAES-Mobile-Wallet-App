import React, { useEffect, useState } from "react";
import {
    StyleSheet,
    View,
    ScrollView,
    TouchableOpacity,
    Text,
    Image,
} from "react-native";

import { Table, Row } from "react-native-table-component";
import {
    collection,
    getDocs,
    where,
    query,
} from "firebase/firestore";
import firestore from "./firebase_setup/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as Contacts from "expo-contacts";
import settingsIcon from "../assets/settingsIcon.png";
import addContactIcon from "../assets/addContactIcon.png";
import returnIcon from "../assets/returnIcon.png";

const ContactsListScreen = ({ navigation }) => {
    const [tableHead, setTableHead] = useState(["Nome", "Telemóvel"]);
    const [widthArr, setWidthArr] = useState([120, 160]);
    const [sortType, setSortType] = useState("vCard");
    const [userPhoneNumber, setUserPhoneNumber] = useState("");
    const [firebaseContacts, setFirebaseContacts] = useState([]);
    const [phoneContacts, setPhoneContacts] = useState([]);
    const [displayedContacts, setDisplayedContacts] = useState([]);

    const updateTable = async () => {
        try {
            const userPhoneNumber = await AsyncStorage.getItem("phoneNumber");
            setUserPhoneNumber(userPhoneNumber);

            const contactsCollectionRef = collection(firestore, "Contacts");
            const contactsQuery = query(
                contactsCollectionRef,
                where("ownerPhoneNumber", "==", userPhoneNumber)
            );

            const contactsSnapshot = await getDocs(contactsQuery);
            const firestoreContacts = contactsSnapshot.docs.map((doc) => {
                const data = doc.data();
                // Ensure the data structure includes phone numbers
                const phoneNumbers = data.phoneNumbers || [];
                return {
                    ...data,
                    phoneNumbers: phoneNumbers,
                };
            });

            setFirebaseContacts(firestoreContacts);
            setDisplayedContacts(firestoreContacts);
        } catch (error) {
            console.error("Error fetching Firestore contacts:", error);
        }
    };

    const fetchPhoneContacts = async () => {
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            if (status === "granted") {
                const { data } = await Contacts.getContactsAsync({
                    fields: [Contacts.Fields.PhoneNumbers],
                });
                if (data.length > 0) {
                    setPhoneContacts(data);
                    setDisplayedContacts(data);
                }
            }
        } catch (error) {
            console.error("Error fetching phone contacts:", error);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            updateTable();
            fetchPhoneContacts();
        }, [])
    );

    const handleSortContacts = () => {
        setSortType((prevSortType) =>
            prevSortType === "vCard" ? "phone" : "vCard"
        );
    };

    const sortContacts = () => {
        return sortType === "vCard" ? firebaseContacts : phoneContacts;
    };

    const renderTableData = () => {
        const renderedData = sortContacts().map((contact) => {
            if (sortType === "vCard") {
                // Render Firebase contacts with name and phone number
                return [
                    contact.name || "",
                    contact.phoneNumber || "",
                ];
            } else {
                // Render phone contacts with name and number
                return [
                    contact.name || "",
                    contact.phoneNumbers && contact.phoneNumbers.length
                        ? contact.phoneNumbers[0].number
                        : "",
                ];
            }
        });

        return renderedData;
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => navigation.navigate("SettingsScreen")}
            >
                <Image source={settingsIcon} style={[styles.icon, { width: 25, height: 25 }]} />
            </TouchableOpacity>

            <Text style={styles.label}>Lista de Contactos</Text>

            <View style={styles.buttonTableContainer}>
                <TouchableOpacity style={styles.buttonTable} onPress={handleSortContacts}>
                    <Text style={styles.buttonLabelTable}>Contactos vCard</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.buttonTable} onPress={handleSortContacts}>
                    <Text style={styles.buttonLabelTable}>Contactos telefónicos</Text>
                </TouchableOpacity>
            </View>

            <ScrollView horizontal={true} style={styles.tableScrollView}>
                <View>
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
                </View>
            </ScrollView>

            <View style={styles.buttonsContainer}>
                <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("AddContactScreen")}>
                    <Image source={addContactIcon} style={styles.icon} />
                    <Text style={styles.buttonLabel}>Adicionar Contacto</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("DashboardScreen")}>
                    <Image source={returnIcon} style={styles.icon} />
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
    label: {fontSize: 20, fontWeight: "bold", color: "#fff", marginBottom: 10},
    header: {height: 50, backgroundColor: "#333"},
    headerText: {textAlign: "center", fontWeight: "bold", color: "#fff"},
    text: {textAlign: "center", fontWeight: "100", color: "#fff"},
    dataWrapper: {marginTop: -1},
    row: {height: 40, backgroundColor: "#444"},
    buttonsContainer: {
        marginTop: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    button: {width: "30%", marginBottom: 10, alignItems: "center"},
    icon: {width: 50, height: 50, marginBottom: 5},
    buttonLabel: {color: "#fff", textAlign: "center", numberOfLines: 1},
    settingsButton: {
        position: "absolute",
        top: 30,
        left: 30,
        alignItems: "center",
    },
    buttonTableContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 30,
        width: '100%', // Set the width to 100% to allow both buttons to be side by side
    },
    buttonTable: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#333',
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#ccc',
        marginBottom: 5,
        marginTop: 5,
    },
    buttonLabelTable: {
        color: "#fff",
        textAlign: "center",
    },
    ScrollViewStyle: {
        maxHeight: 380,
        maxWidth: 300,
    },
    tableScrollView: {
        maxHeight: 380,
        maxWidth: 300,
    },
    sendMoneyButton: {
        backgroundColor: "#4CAF50",
        padding: 5,
        borderRadius: 5,
        margin: 5,
        alignItems: "center",
    },
    sendMoneyButtonText: {
        color: "#fff",
    },
});

export default ContactsListScreen;