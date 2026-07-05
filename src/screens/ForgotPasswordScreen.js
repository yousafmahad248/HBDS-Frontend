import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, StatusBar, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/api';
import { ActivityIndicator } from 'react-native';

export default function ForgotPasswordScreen({ navigation, route }) {
    const { role } = route.params || { role: 'donor' };
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendOTP = async () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address.');
            return;
        }
        setLoading(true);
        try {
            const response = await authService.forgotPassword(email, role);
            Alert.alert('OTP Sent', response.msg || 'Please check your email for the OTP.');
            setStep(2);
        } catch (error) {
            const errorMessage = error.error ? `${error.msg}\nDetails: ${error.error}` : error.msg || 'Failed to send OTP.';
            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!otp) {
            Alert.alert('Error', 'Please enter the OTP.');
            return;
        }
        setLoading(true);
        try {
            const response = await authService.verifyOTP(email, otp, role);
            Alert.alert('Success', response.msg || 'OTP verified successfully.');
            setStep(3);
        } catch (error) {
            Alert.alert('Error', error.msg || 'Invalid or expired OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }
        setLoading(true);
        try {
            const response = await authService.resetPassword(email, otp, newPassword, role);
            Alert.alert('Success', response.msg || 'Your password has been reset successfully.', [
                { text: 'OK', onPress: () => navigation.navigate('Login', { role }) }
            ]);
        } catch (error) {
            Alert.alert('Error', error.msg || 'Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Login', { role })}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>

                <Text style={styles.title}>Forgot Password</Text>
                <Text style={styles.subtitle}>
                    {step === 1 && "Enter your email to receive an OTP."}
                    {step === 2 && "Enter the OTP sent to your email."}
                    {step === 3 && "Set your new password."}
                </Text>

                <View style={styles.formContainer}>
                    {step === 1 && (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="Email Address"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                placeholderTextColor="#666"
                            />
                            <TouchableOpacity 
                                style={[styles.actionButton, loading && styles.disabledButton]} 
                                onPress={handleSendOTP}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>Send OTP</Text>}
                            </TouchableOpacity>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter OTP"
                                value={otp}
                                onChangeText={setOtp}
                                keyboardType="number-pad"
                                placeholderTextColor="#666"
                            />
                            <TouchableOpacity 
                                style={[styles.actionButton, loading && styles.disabledButton]} 
                                onPress={handleVerifyOTP}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>Verify OTP</Text>}
                            </TouchableOpacity>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="New Password"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={true}
                                placeholderTextColor="#666"
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={true}
                                placeholderTextColor="#666"
                            />
                            <TouchableOpacity 
                                style={[styles.actionButton, loading && styles.disabledButton]} 
                                onPress={handleResetPassword}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>Reset Password</Text>}
                            </TouchableOpacity>
                        </>
                    )}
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
        paddingTop: 60,
    },
    backButton: {
        marginBottom: 20,
        alignSelf: 'flex-start',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 10,
        fontFamily: 'serif',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 40,
    },
    formContainer: {
        width: '100%',
    },
    input: {
        height: 55,
        borderColor: '#757575',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 20,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    actionButton: {
        backgroundColor: '#C62828',
        height: 55,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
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
    disabledButton: {
        opacity: 0.7,
    },
});
