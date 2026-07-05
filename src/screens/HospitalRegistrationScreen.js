import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { ActivityIndicator } from 'react-native';

import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { validateAuthFields } from '../utils/validation';
import { NotificationContext } from '../context/NotificationContext';

export default function HospitalRegistrationScreen({ navigation }) {
    const [hospitalName, setHospitalName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [address, setAddress] = useState('');
    const [website, setWebsite] = useState('');
    const [profileImage, setProfileImage] = useState(null);
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const { initializeNotifications } = useContext(NotificationContext);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled) {
            setProfileImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
        }
    };

    const fetchLocation = async () => {
        setLoadingLocation(true);
        try {
            // Check if location services are enabled on the device
            const enabled = await Location.hasServicesEnabledAsync();
            if (!enabled) {
                Alert.alert('Location Disabled', 'Please enable location/GPS on your device.');
                setLoadingLocation(false);
                return;
            }

            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Permission to access location was denied');
                setLoadingLocation(false);
                return;
            }

            // Get current position with Balanced accuracy
            let locationData = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            
            const { latitude: lat, longitude: lon } = locationData.coords;
            setLatitude(lat);
            setLongitude(lon);

            // Reverse geocode with comprehensive address builder
            let addressResponse = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
            if (addressResponse.length > 0) {
                const addr = addressResponse[0];
                const addressParts = [
                    addr.name,
                    addr.street,
                    addr.district,
                    addr.city,
                    addr.region
                ].filter(Boolean);

                const readableAddress = addressParts.join(', ');
                setAddress(readableAddress || `${lat.toFixed(4)}, ${lon.toFixed(4)}`);
            } else {
                setAddress(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
            }
        } catch (error) {
            console.error('Location fetch error:', error);
            Alert.alert('Error', 'Failed to fetch location. Please ensure your GPS is on and try again.');
        } finally {
            setLoadingLocation(false);
        }
    };

    const handleRegister = async () => {
        // Check required fields first
        if (!hospitalName || !email || !password || !address || !phone) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        // Validate email format and password strength
        const validationError = validateAuthFields({ email, password });
        if (validationError) {
            Alert.alert('Invalid Input', validationError);
            return;
        }

        try {
            const data = await authService.registerHospital({
                hospitalName,
                email,
                password,
                phone,
                address,
                latitude,
                longitude,
                website,
                profilePicture: profileImage
            });

            console.log('Hospital Registered:', data);
            await AsyncStorage.setItem('token', data.token);
            await AsyncStorage.setItem('userRole', 'hospital');
            if (data.user) {
                await AsyncStorage.setItem('user', JSON.stringify(data.user));
            }

            if (initializeNotifications) {
                await initializeNotifications();
            }

            Alert.alert('Success', 'Hospital account created!', [
                { text: 'OK', onPress: () => navigation.replace('HospitalProfile') }
            ]);
        } catch (error) {
            console.error('Registration Error:', error);
            Alert.alert('Registration Failed', error.msg || error.message || 'Something went wrong');
        }
    };

    const content = (
        <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
            bounces={true}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.navigate('RoleSelection')} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={28} color="#D32F2F" />
                </TouchableOpacity>
                <Text style={styles.title}>Hospital SignUp</Text>
            </View>

            {/* Profile Picture Placeholder */}
            <View style={styles.profileContainer}>
                <TouchableOpacity style={styles.profileCircle} activeOpacity={0.7} onPress={pickImage}>
                    {profileImage ? (
                        <Image source={{ uri: profileImage }} style={styles.profileImage} />
                    ) : (
                        <Ionicons name="business" size={40} color="#D32F2F" />
                    )}
                    <View style={styles.plusBadge}>
                        <Ionicons name={profileImage ? "pencil" : "add"} size={16} color="#FFF" />
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                    <Ionicons name="medkit-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Hospital Name"
                        value={hospitalName}
                        onChangeText={setHospitalName}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Contact Phone"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Full Address"
                        value={address}
                        onChangeText={setAddress}
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity onPress={fetchLocation} disabled={loadingLocation} activeOpacity={0.7}>
                        {loadingLocation ? (
                            <ActivityIndicator size="small" color="#D32F2F" />
                        ) : (
                            <Ionicons name="locate" size={24} color="#D32F2F" />
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="globe-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Website (Optional)"
                        value={website}
                        onChangeText={setWebsite}
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#666" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleRegister}
                    activeOpacity={0.8}
                >
                    <Text style={styles.saveButtonText}>Register Profile</Text>
                </TouchableOpacity>
                
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>Already registered? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Login', { role: 'hospital' })}>
                        <Text style={styles.footerLink}>Log In</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );

    if (Platform.OS === 'web') {
        return (
            <View style={[styles.container, { height: '100vh' }]}>
                {content}
            </View>
        );
    }

    if (Platform.OS === 'ios') {
        return (
            <KeyboardAvoidingView
                behavior="padding"
                style={styles.container}
            >
                {content}
            </KeyboardAvoidingView>
        );
    }

    return (
        <View style={styles.container}>
            {content}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 150, 
        paddingTop: 50,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 30,
        position: 'relative',
        height: 40,
    },
    backButton: {
        position: 'absolute',
        left: 0,
        padding: 5,
        zIndex: 10,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: 0.5,
    },
    profileContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    profileCircle: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#D32F2F",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
    plusBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: '#D32F2F',
        borderRadius: 15,
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#BDBDBD',
    },
    profileImage: {
        width: 110,
        height: 110,
        borderRadius: 55,
    },
    formContainer: {
        width: '100%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 56,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        height: '100%',
    },
    saveButton: {
        backgroundColor: '#D32F2F',
        height: 56,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        shadowColor: "#D32F2F",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 1,
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 25,
    },
    footerText: {
        color: '#666',
        fontSize: 15,
    },
    footerLink: {
        color: '#D32F2F',
        fontSize: 15,
        fontWeight: 'bold',
    }
});
