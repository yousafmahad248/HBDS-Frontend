import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateAuthFields } from '../utils/validation';
import { CommonActions } from '@react-navigation/native';
import { NotificationContext } from '../context/NotificationContext';

export default function LoginScreen({ navigation, route }) {
    const { role } = route.params || { role: 'donor' }; // Default to donor if not specified
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { initializeNotifications } = useContext(NotificationContext);

    const handleLogin = async () => {
        // Validate email format and password rules before submitting
        const validationError = validateAuthFields({ email, password });
        if (validationError) {
            Alert.alert('Invalid Input', validationError);
            return;
        }

        try {
            const data = await authService.login({ email, password, role });
            console.log(`Login success as ${role}:`, data);

            await AsyncStorage.setItem('token', data.token);
            await AsyncStorage.setItem('userRole', role);

            if (data.user) {
                await AsyncStorage.setItem('user', JSON.stringify(data.user));
            }
 
            if (initializeNotifications) {
                await initializeNotifications();
            }
            // Reset the navigation stack to prevent going back to login/selection
            const resetAction = CommonActions.reset({
                index: 0,
                routes: [{ name: role === 'hospital' ? 'HospitalProfile' : 'UserProfile' }],
            });
            navigation.dispatch(resetAction);
        } catch (error) {
            console.error('Login Error:', error);
            Alert.alert('Login Failed', error.msg || error.message || 'Invalid credentials');
        }
    };

    const handleRegister = () => {
        if (role === 'hospital') {
            navigation.navigate('HospitalRegistration');
        } else {
            navigation.navigate('DonorRegistration');
        }
    };

    const handleForgotPassword = () => {
        navigation.navigate('ForgotPassword', { role });
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            {/* Back Button positioned absolutely in the main container */}
            <TouchableOpacity onPress={() => navigation.navigate('RoleSelection')} style={styles.backButton}>
                <Ionicons name="arrow-back" size={32} color="#D32F2F" />
            </TouchableOpacity>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                <Text style={styles.title}>{role === 'hospital' ? 'Hospital Login' : 'Donor Login'}</Text>

                <View style={styles.formContainer}>
                    <View style={styles.inputContainer}>
                        <Ionicons name="mail-outline" size={24} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholderTextColor="#666"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={24} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            placeholderTextColor="#666"
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={24} color="#666" style={styles.inputIconRight} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.loginButtonText}>Login</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.forgotPassword} onPress={handleForgotPassword}>
                        <Text style={styles.forgotPasswordText}>Forget password?</Text>
                    </TouchableOpacity>

                    <View style={styles.registerContainer}>
                        <Text style={styles.noAccountText}>Don't have an account?</Text>
                        <TouchableOpacity onPress={handleRegister}>
                            <Text style={styles.registerText}>Register</Text>
                        </TouchableOpacity>
                    </View>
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
    backButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 40,
        left: 20,
        zIndex: 10,
        padding: 5,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 30,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 50,
        fontFamily: 'serif',
        alignSelf: 'flex-start',
        marginLeft: 10,
    },
    formContainer: {
        width: '100%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 55,
        borderColor: '#757575',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 20,
        backgroundColor: '#fff',
    },
    inputIcon: {
        marginRight: 10,
    },
    inputIconRight: {
        marginLeft: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    loginButton: {
        backgroundColor: '#C62828', // Deep red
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
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    forgotPassword: {
        alignItems: 'center',
        marginTop: 20,
    },
    forgotPasswordText: {
        color: '#000000',
        fontSize: 14,
    },
    registerContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    noAccountText: {
        color: '#000000',
        fontSize: 14,
        marginBottom: 5,
    },
    registerText: {
        color: '#D32F2F', // Red color for register link
        fontSize: 16,
        fontWeight: 'bold',
    },
});
