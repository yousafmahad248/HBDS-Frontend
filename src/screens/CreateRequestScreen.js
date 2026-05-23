import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform, KeyboardAvoidingView } from 'react-native';

export default function CreateRequestScreen({ navigation }) {
    const [patientName, setPatientName] = useState('');
    const [bloodType, setBloodType] = useState('A+');
    const [hospitalName, setHospitalName] = useState('City Hospital'); // Default for now
    const [urgency, setUrgency] = useState('High');
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        // Implement request submission logic
        console.log('Request submitted:', { patientName, bloodType, urgency, description });
        navigation.goBack(); // Or navigate to a success/dashboard screen
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <View style={styles.header}>
                    <Text style={styles.title}>New Blood Request</Text>
                    <Text style={styles.subtitle}>Fill in details to request blood donation</Text>
                </View>

                <View style={styles.formContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Patient Name"
                        value={patientName}
                        onChangeText={setPatientName}
                        placeholderTextColor="#666"
                    />

                    {/* Simple Picker Replacement for now */}
                    <View style={styles.pickerContainer}>
                        <Text style={styles.label}>Blood Type</Text>
                        <TextInput
                            style={styles.pickerInput}
                            placeholder="A+"
                            value={bloodType}
                            onChangeText={setBloodType}
                        />
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Urgency Level (e.g., High, Medium)"
                        value={urgency}
                        onChangeText={setUrgency}
                        placeholderTextColor="#666"
                    />

                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Additional Details / Description"
                        value={description}
                        onChangeText={setDescription}
                        multiline={true}
                        numberOfLines={4}
                        placeholderTextColor="#666"
                    />

                    <TouchableOpacity
                        style={styles.submitButton}
                        onPress={handleSubmit}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.submitButtonText}>Post Request</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        justifyContent: 'center',
    },
    header: {
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#C62828',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 14,
        color: '#757575',
    },
    formContainer: {
        width: '100%',
    },
    input: {
        height: 55,
        borderColor: '#BDBDBD',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 20,
        fontSize: 16,
        backgroundColor: '#FAFAFA',
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top', // For Android
        paddingTop: 15,
    },
    pickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 55,
        borderColor: '#BDBDBD',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 20,
        backgroundColor: '#FAFAFA',
    },
    label: {
        fontSize: 16,
        color: '#555',
    },
    pickerInput: {
        fontSize: 16,
        color: '#000',
        fontWeight: 'bold',
        textAlign: 'right',
        width: 100,
    },
    submitButton: {
        backgroundColor: '#C62828',
        height: 55,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        marginTop: 10,
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
