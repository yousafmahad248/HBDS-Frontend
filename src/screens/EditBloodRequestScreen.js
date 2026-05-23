import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { requestService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditBloodRequestScreen({ navigation, route }) {
    const { request } = route.params;

    const [patientName, setPatientName] = useState(request.patientName || '');
    const [bloodGroup, setBloodGroup] = useState(request.bloodGroup || '');
    const [units, setUnits] = useState(request.units?.toString() || '');
    const [urgency, setUrgency] = useState(request.urgency || 'Normal');
    const [description, setDescription] = useState(request.description || '');

    const handleUpdate = async () => {
        if (!patientName || !bloodGroup || !units) {
            Alert.alert('Error', 'Please fill in all required fields.');
            return;
        }

        try {
            const token = await AsyncStorage.getItem('token');
            const data = await requestService.updateRequest(request._id, {
                patientName,
                bloodGroup,
                units: parseInt(units),
                urgency,
                description
            }, token);

            console.log('Update Request Success:', data);
            Alert.alert('Success', 'Blood request updated successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Update Request Error:', error);
            Alert.alert('Error', error.msg || 'Could not update request');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Blood Request</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                <Text style={styles.label}>Patient Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter Patient Name"
                    value={patientName}
                    onChangeText={setPatientName}
                    placeholderTextColor="#999"
                />

                <Text style={styles.label}>Blood Group Needed</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. A+, O-"
                    value={bloodGroup}
                    onChangeText={setBloodGroup}
                    placeholderTextColor="#999"
                />

                <Text style={styles.label}>Units Required</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Number of units/bags"
                    value={units}
                    onChangeText={setUnits}
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                />

                <Text style={styles.label}>Urgency Level</Text>
                <View style={styles.urgencyContainer}>
                    {['Critical', 'High', 'Normal'].map((level) => (
                        <TouchableOpacity
                            key={level}
                            style={[
                                styles.urgencyButton,
                                urgency === level ? styles.urgencyButtonSelected : {},
                                (level === 'Critical' && urgency === 'Critical') ? { backgroundColor: '#D32F2F' } : {},
                                (level === 'High' && urgency === 'High') ? { backgroundColor: '#F57C00' } : {},
                                (level === 'Normal' && urgency === 'Normal') ? { backgroundColor: '#388E3C' } : {}
                            ]}
                            onPress={() => setUrgency(level)}
                        >
                            <Text style={[
                                styles.urgencyText,
                                urgency === level ? { color: '#FFF' } : {}
                            ]}>{level}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.label}>Additional Description (Optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Any specific instructions..."
                    value={description}
                    onChangeText={setDescription}
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholderTextColor="#999"
                />

                <TouchableOpacity
                    style={styles.postButton}
                    onPress={handleUpdate}
                    activeOpacity={0.8}
                >
                    <Text style={styles.postButtonText}>Update Request</Text>
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
    },
    backButton: {
        marginRight: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingBottom: 40,
        paddingTop: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 10,
    },
    input: {
        height: 50,
        borderColor: '#E0E0E0',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 10,
        fontSize: 16,
        backgroundColor: '#FAFAFA',
        color: '#000',
    },
    textArea: {
        height: 100,
        paddingTop: 15,
    },
    urgencyContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    urgencyButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginHorizontal: 5,
    },
    urgencyButtonSelected: {
        borderColor: 'transparent',
    },
    urgencyText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
    },
    postButton: {
        backgroundColor: '#C62828',
        height: 55,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    postButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
