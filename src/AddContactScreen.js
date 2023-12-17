import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, TextInput } from 'react-native';
import { collection, addDoc, query, getDocs, where } from 'firebase/firestore'; // Import getDocs and where
import firestore from './firebase_setup/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import your image assets
import checkIcon from '../assets/checkIcon.png';
import cancelIcon from '../assets/cancelIcon.png';

const AddContactScreen = ({ navigation }) => {
    const [newContactPhoneNumber, setNewContactPhoneNumber] = useState('');
    const [name, setName] = useState('');
    const [newContactPhoneNumberError, setNewContactPhoneNumberError] = useState(false);
    const [userPhoneNumberError, setUserPhoneNumberError] = useState(false);
    const [contactNotExistError, setContactNotExistError] = useState(false);
    const [contactAlreadyExistsError, setContactAlreadyExistsError] = useState(false);
    const [fieldsEmptyError, setFieldsEmptyError] = useState(false);

    const handleCancel = () => {
        // Navigate to DashboardScreen
        navigation.navigate('ContactListScreen');
    };

    const handlePhoneNumberChange = (text) => {
        setNewContactPhoneNumber(text.replace(/[^0-9]/g, ''));
        setNewContactPhoneNumberError(false);
        setContactNotExistError(false); // Reset contactNotExistError when the user changes the phone number
        setContactAlreadyExistsError(false); // Reset contactAlreadyExistsError when the user changes the phone number
        setFieldsEmptyError(false); // Reset fieldsEmptyError when the user changes the phone number
    };

    const handleAddContact = async () => {
        try {
            let isValid = true;
            let phoneNumberExists = false;
            let contactAlreadyExists = false;

            const loggedInUserPhoneNumber = await AsyncStorage.getItem('phoneNumber');

            // Check if the phone number field is empty
            if (!newContactPhoneNumber) {
                setFieldsEmptyError(true);
                isValid = false;
            } else {
                // Validate new contact's phone number
                if (!validatePhoneNumber()) {
                    setNewContactPhoneNumberError(true);
                    isValid = false;
                }

                // Check if the new contact's phone number exists in UserData collection
                const usersRef = collection(firestore, 'UserData');
                const userQuery = query(usersRef, where('phoneNumber', '==', newContactPhoneNumber));
                const userQuerySnapshot = await getDocs(userQuery);

                userQuerySnapshot.forEach((doc) => {
                    const data = doc.data();
                    if (data.phoneNumber === newContactPhoneNumber) {
                        phoneNumberExists = true;
                    }
                });

                // Check if the new contact's phone number is the same as the logged-in user's phone number
                if (newContactPhoneNumber === loggedInUserPhoneNumber) {
                    setUserPhoneNumberError(true);
                    isValid = false;
                }

                if (!phoneNumberExists) {
                    setContactNotExistError(true);
                    isValid = false;
                }

                // Check if the new contact already exists in the Contacts collection
                const contactsRef = collection(firestore, 'Contacts');
                const contactsQuery = query(
                    contactsRef,
                    where('ownerPhoneNumber', '==', loggedInUserPhoneNumber),
                    where('phoneNumber', '==', newContactPhoneNumber)
                );
                const contactsQuerySnapshot = await getDocs(contactsQuery);

                if (!contactsQuerySnapshot.empty) {
                    contactAlreadyExists = true;
                    setContactAlreadyExistsError(true);
                    isValid = false;
                }
            }

            if (isValid) {
                // Add contact to the Contacts collection
                const contactsCollection = collection(firestore, 'Contacts');

                await addDoc(contactsCollection, {
                    name: name,
                    phoneNumber: newContactPhoneNumber,
                    ownerPhoneNumber: loggedInUserPhoneNumber,
                });

                console.log('Contact added successfully!');
                navigation.navigate('ContactListScreen');
            }
        } catch (error) {
            console.error('Error adding contact:', error);
        }
    };

    const validatePhoneNumber = () => {
        return newContactPhoneNumber.length === 9;
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Adicionar Contacto</Text>

            <View style={styles.formContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Nº Telemovel"
                    placeholderTextColor="#FFFFFF"
                    keyboardType="numeric"
                    value={newContactPhoneNumber}
                    onChangeText={handlePhoneNumberChange}
                    maxLength={9}
                />
                {fieldsEmptyError && (
                    <Text style={styles.errorLabel}>Campos por preencher.</Text>
                )}
                {userPhoneNumberError && (
                    <Text style={styles.errorLabel}>Número inválido.</Text>
                )}
                {contactNotExistError && !fieldsEmptyError && (
                    <Text style={styles.errorLabel}>Número Inexistente.</Text>
                )}
                {contactAlreadyExistsError && (
                    <Text style={styles.errorLabel}>Contacto já adicionado.</Text>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Nome"
                    placeholderTextColor="#FFFFFF"
                    maxLength={20}
                    value={name}
                    onChangeText={(text) => setName(text)}
                />
            </View>

            <View style={styles.buttonsContainer}>
                <TouchableOpacity style={styles.button} onPress={handleAddContact}>
                    <Image source={checkIcon} style={styles.icon} />
                    <Text style={styles.buttonLabel}>Confirmar</Text>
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
        justifyContent: 'center',
        padding: 16,
        backgroundColor: '#222',
        alignItems: 'center',
    },
    label: { fontSize: 30, fontWeight: 'bold', color: '#fff', marginBottom: 30 },
    formContainer: { width: '80%' },
    input: {
        backgroundColor: '#444',
        color: '#fff',
        height: 40,
        marginBottom: 10,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    buttonsContainer: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '60%',
    },
    button: { width: '45%', marginBottom: 10, alignItems: 'center' },
    icon: { width: 50, height: 50, marginBottom: 5 },
    buttonLabel: { color: '#fff', textAlign: 'center', numberOfLines: 1 },
    errorLabel: {
        color: 'red',
        fontSize: 12,
        alignSelf: 'flex-center',
        marginLeft: 10,
        marginTop: 1,
    },
});

export default AddContactScreen;
