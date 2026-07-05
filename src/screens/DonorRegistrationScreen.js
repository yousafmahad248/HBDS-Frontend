import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, Image, Modal, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { ActivityIndicator } from 'react-native';

import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { validateAuthFields } from '../utils/validation';
import { NotificationContext } from '../context/NotificationContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorRegistrationScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    // gender starts as an empty string — user must pick one before submitting
    const [gender, setGender] = useState('');
    const [bloodGroup, setBloodGroup] = useState('A+');
    const [location, setLocation] = useState('');
    const [profileImage, setProfileImage] = useState(null);
    const [cnic, setCnic] = useState('');
    const [bloodReport, setBloodReport] = useState(null);
    const [showBloodGroupPicker, setShowBloodGroupPicker] = useState(false);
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

    const pickBloodReport = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled) {
            setBloodReport(`data:image/jpeg;base64,${result.assets[0].base64}`);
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

            // Get current position with Balanced accuracy for better reliability
            let locationData = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            
            const { latitude: lat, longitude: lon } = locationData.coords;
            setLatitude(lat);
            setLongitude(lon);

            // Reverse geocode to get a readable address
            let addressResponse = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
            if (addressResponse.length > 0) {
                const addr = addressResponse[0];
                
                // Construct a more comprehensive address string
                // Including name and district as 'street' is often empty
                const addressParts = [
                    addr.name,
                    addr.street,
                    addr.district,
                    addr.city,
                    addr.region
                ].filter(Boolean);

                const readableAddress = addressParts.join(', ');
                setLocation(readableAddress || `${lat.toFixed(4)}, ${lon.toFixed(4)}`);
            } else {
                setLocation(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
            }
        } catch (error) {
            console.error('Location fetch error:', error);
            Alert.alert('Error', 'Failed to fetch location. Please ensure your GPS is on and try again.');
        } finally {
            setLoadingLocation(false);
        }
    };

    const handleRegister = async () => {
        // Step 1: Make sure all required text fields are filled in
        if (!name || !email || !password || !bloodGroup || !location || !cnic) {
            Alert.alert('Error', 'Please fill in all required fields (Name, Email, Password, Blood Group, Location, and CNIC)');
            return;
        }

        // Step 1.5: Validate CNIC format (exactly 13 digits)
        if (!/^\d{13}$/.test(cnic)) {
            Alert.alert('Invalid CNIC', 'CNIC must be exactly 13 digits without dashes');
            return;
        }

        // Step 2: Make sure the user has selected a gender
        // gender is '' by default, so this catches an empty selection
        if (!gender) {
            Alert.alert('Error', 'Please select your gender');
            return;
        }

        // Step 3: Validate email format and password strength
        const validationError = validateAuthFields({ email, password });
        if (validationError) {
            Alert.alert('Invalid Input', validationError);
            return;
        }

        try {
            // Step 4: Send all form data — including gender — to the backend
            const data = await authService.registerUser({
                name,
                email,
                password,
                phone,
                gender,        // <-- newly added field
                bloodGroup,
                location,
                latitude,
                longitude,
                profilePicture: profileImage,
                cnic,
                bloodReport
            });

            console.log('Donor Registered:', data);
            await AsyncStorage.setItem('token', data.token);
            await AsyncStorage.setItem('userRole', 'donor');
            if (data.user) {
                await AsyncStorage.setItem('user', JSON.stringify(data.user));
            }

            if (initializeNotifications) {
                await initializeNotifications();
            }

            Alert.alert('Success', 'Account created successfully!', [
                { text: 'OK', onPress: () => navigation.replace('UserProfile') }
            ]);
        } catch (error) {
            console.error('Registration Error:', error);
            Alert.alert('Registration Failed', error.msg || error.message || 'Something went wrong');
        }
    };

    const content = (
        <React.Fragment>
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
                    <Text style={styles.title}>Donor Registration</Text>
                </View>

                {/* Profile Picture Placeholder */}
                <View style={styles.profileContainer}>
                    <TouchableOpacity style={styles.profileCircle} activeOpacity={0.7} onPress={pickImage}>
                        {profileImage ? (
                            <Image source={{ uri: profileImage }} style={styles.profileImage} />
                        ) : (
                            <Ionicons name="camera" size={36} color="#D32F2F" />
                        )}
                        <View style={styles.plusBadge}>
                            <Ionicons name={profileImage ? "pencil" : "add"} size={16} color="#FFF" />
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            value={name}
                            onChangeText={setName}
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
                            placeholder="Phone Number"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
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

                    {/* ── Gender Selection ──────────────────────────────────────
                         We show two radio-button style buttons: Male and Female.
                         When the user taps one, that value is saved in `gender`.
                         The selected button is highlighted in red; the other stays white.
                    ──────────────────────────────────────────────────────────── */}
                    <View style={styles.genderContainer}>
                        {/* Small label above the buttons */}
                        <View style={styles.genderLabelRow}>
                            <Ionicons name="person-circle-outline" size={20} color="#666" />
                            <Text style={styles.genderLabel}>Gender <Text style={styles.genderRequired}>*</Text></Text>
                        </View>

                        {/* Row of two radio buttons */}
                        <View style={styles.genderButtonRow}>

                            {/* Male Button */}
                            <TouchableOpacity
                                style={[
                                    styles.genderButton,
                                    // If 'Male' is selected, apply the active (red) style
                                    gender === 'Male' && styles.genderButtonActive,
                                ]}
                                onPress={() => setGender('Male')}  // save 'Male' to state
                                activeOpacity={0.8}
                            >
                                {/* Radio circle: filled when selected */}
                                <View style={[
                                    styles.radioCircle,
                                    gender === 'Male' && styles.radioCircleActive,
                                ]}>
                                    {gender === 'Male' && <View style={styles.radioInnerDot} />}
                                </View>
                                <Ionicons
                                    name="male"
                                    size={18}
                                    color={gender === 'Male' ? '#D32F2F' : '#666'}
                                    style={{ marginHorizontal: 6 }}
                                />
                                <Text style={[
                                    styles.genderButtonText,
                                    gender === 'Male' && styles.genderButtonTextActive,
                                ]}>Male</Text>
                            </TouchableOpacity>

                            {/* Female Button */}
                            <TouchableOpacity
                                style={[
                                    styles.genderButton,
                                    // If 'Female' is selected, apply the active (red) style
                                    gender === 'Female' && styles.genderButtonActive,
                                ]}
                                onPress={() => setGender('Female')}  // save 'Female' to state
                                activeOpacity={0.8}
                            >
                                {/* Radio circle: filled when selected */}
                                <View style={[
                                    styles.radioCircle,
                                    gender === 'Female' && styles.radioCircleActive,
                                ]}>
                                    {gender === 'Female' && <View style={styles.radioInnerDot} />}
                                </View>
                                <Ionicons
                                    name="female"
                                    size={18}
                                    color={gender === 'Female' ? '#D32F2F' : '#666'}
                                    style={{ marginHorizontal: 6 }}
                                />
                                <Text style={[
                                    styles.genderButtonText,
                                    gender === 'Female' && styles.genderButtonTextActive,
                                ]}>Female</Text>
                            </TouchableOpacity>

                        </View>
                    </View>
                    {/* ── End Gender Selection ────────────────────────────────── */}

                    {/* Blood Group Modal Picker */}
                    <TouchableOpacity 
                        style={styles.inputContainer} 
                        activeOpacity={0.8}
                        onPress={() => setShowBloodGroupPicker(true)}
                    >
                        <Ionicons name="water-outline" size={20} color="#D32F2F" style={styles.inputIcon} />
                        <Text style={styles.pickerLabel}>Blood Group</Text>
                        <Text style={styles.pickerValue}>{bloodGroup}</Text>
                        <Ionicons name="chevron-down" size={20} color="#D32F2F" />
                    </TouchableOpacity>

                    <View style={styles.inputContainer}>
                        <Ionicons name="card-outline" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="CNIC (13 digits)"
                            value={cnic}
                            onChangeText={setCnic}
                            keyboardType="numeric"
                            maxLength={13}
                            placeholderTextColor="#999"
                        />
                    </View>

                    <TouchableOpacity 
                        style={styles.inputContainer} 
                        activeOpacity={0.8}
                        onPress={pickBloodReport}
                    >
                        <Ionicons name="document-text-outline" size={20} color="#666" style={styles.inputIcon} />
                        <Text style={styles.pickerLabel}>Blood Report</Text>
                        <Text style={[styles.pickerValue, { color: bloodReport ? '#4CAF50' : '#D32F2F', fontSize: 14 }]}>
                            {bloodReport ? 'Uploaded' : 'Required'}
                        </Text>
                        <Ionicons name={bloodReport ? "checkmark-circle" : "cloud-upload-outline"} size={20} color={bloodReport ? "#4CAF50" : "#D32F2F"} />
                    </TouchableOpacity>

                    <View style={styles.inputContainer}>
                        <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="City, Area (Location)"
                            value={location}
                            onChangeText={setLocation}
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

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleRegister}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.saveButtonText}>Save</Text>
                    </TouchableOpacity>
                    
                    <View style={styles.footerContainer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.footerLink}>Log In</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Blood Group Modal */}
            <Modal visible={showBloodGroupPicker} transparent animationType="fade">
                <TouchableOpacity 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                    onPress={() => setShowBloodGroupPicker(false)}
                >
                    <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
                        <Text style={styles.modalTitle}>Select Blood Group</Text>
                        <FlatList
                            data={BLOOD_GROUPS}
                            keyExtractor={(item) => item}
                            numColumns={4}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    style={[styles.bloodGroupItem, bloodGroup === item && styles.bloodGroupItemSelected]}
                                    onPress={() => {
                                        setBloodGroup(item);
                                        setShowBloodGroupPicker(false);
                                    }}
                                >
                                    <Text style={[styles.bloodGroupText, bloodGroup === item && styles.bloodGroupTextSelected]}>
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </React.Fragment>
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

    // Android automatically handles keyboard resizing natively, KeyboardAvoidingView breaks inner scrolls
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
        paddingBottom: 150, // Massive cushion to ensure Save button is visible on small android screens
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
    profileImage: {
        width: 110,
        height: 110,
        borderRadius: 55,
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
        borderColor: '#FFF',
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
    pickerLabel: {
        fontSize: 16,
        color: '#999',
        flex: 1,
    },
    pickerValue: {
        fontSize: 18,
        color: '#D32F2F',
        fontWeight: 'bold',
        marginRight: 10,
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
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 24,
        width: '85%',
        minHeight: 250,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
    },
    bloodGroupItem: {
        flex: 1,
        margin: 5,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    bloodGroupItemSelected: {
        backgroundColor: '#FFEBEE',
        borderColor: '#D32F2F',
    },
    bloodGroupText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
    },
    bloodGroupTextSelected: {
        color: '#D32F2F',
    },

    // ── Gender Styles ─────────────────────────────────────────────────────────
    // Wrapper card that matches the look of other form rows
    genderContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        marginBottom: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    // Row that holds the icon + 'Gender' label
    genderLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    genderLabel: {
        fontSize: 14,
        color: '#666',
        marginLeft: 8,
        fontWeight: '500',
    },
    // Red asterisk to indicate required field
    genderRequired: {
        color: '#D32F2F',
        fontWeight: 'bold',
    },
    // Row that holds both Male and Female buttons side-by-side
    genderButtonRow: {
        flexDirection: 'row',
        gap: 12,           // space between the two buttons
    },
    // Each individual button (Male / Female)
    genderButton: {
        flex: 1,           // both buttons share the available width equally
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 44,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: '#E0E0E0',
        backgroundColor: '#FAFAFA',
    },
    // Style applied to the selected button
    genderButtonActive: {
        borderColor: '#D32F2F',
        backgroundColor: '#FFF5F5',
    },
    genderButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#666',
    },
    // Text colour changes to red when the button is selected
    genderButtonTextActive: {
        color: '#D32F2F',
    },
    // The outer ring of each radio button
    radioCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#CCC',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 2,
    },
    // Ring turns red when selected
    radioCircleActive: {
        borderColor: '#D32F2F',
    },
    // Filled dot inside the ring — only shows when selected
    radioInnerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#D32F2F',
    },
    // ── End Gender Styles ─────────────────────────────────────────────────────
});
