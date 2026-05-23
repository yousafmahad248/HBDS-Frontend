import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';

export default function VerifyOtpScreen({ navigation, route }) {
    const { email } = route.params || {};
    const [otp, setOtp] = useState('');

    const handleVerify = () => {
        // Implement OTP verification logic
        console.log('Verifying OTP:', otp);
        if (otp === '1234') { // Mock verification
            navigation.navigate('ResetPassword', { email });
        } else {
            alert('Invalid OTP');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <View style={styles.header}>
                    <Text style={styles.title}>Verify OTP</Text>
                    <Text style={styles.subtitle}>Enter the 4-digit code sent to {email}</Text>
                </View>

                <View style={styles.formContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="----"
                        value={otp}
                        onChangeText={setOtp}
                        keyboardType="number-pad"
                        maxLength={4}
                        textAlign="center"
                        placeholderTextColor="#666"
                    />

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleVerify}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.actionButtonText}>Verify</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.resendButton}
                    onPress={() => console.log('Resend OTP')}
                >
                    <Text style={styles.resendText}>Resend Code</Text>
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
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        justifyContent: 'center',
    },
    header: {
        marginBottom: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#000000',
        fontFamily: 'serif',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#757575',
        textAlign: 'center',
    },
    formContainer: {
        width: '100%',
        marginBottom: 20,
    },
    input: {
        height: 60,
        borderColor: '#757575',
        borderWidth: 1,
        borderRadius: 10,
        marginBottom: 25,
        fontSize: 24,
        letterSpacing: 10,
        backgroundColor: '#fff',
        alignSelf: 'center',
        width: 150,
    },
    actionButton: {
        backgroundColor: '#C62828', // Deep red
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
    },
    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    resendButton: {
        alignItems: 'center',
        marginTop: 10,
    },
    resendText: {
        color: '#D32F2F',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
