import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, Image, Modal, FlatList, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function EditDonorProfileScreen({ route, navigation }) {
    const { user } = route.params;

    const [name, setName] = useState(user.name || '');
    const [email, setEmail] = useState(user.email || '');
    const [phone, setPhone] = useState(user.phone || '');
    const [location, setLocation] = useState(user.location || '');
    const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || 'A+');
    const [latitude, setLatitude] = useState(user.latitude || null);
    const [longitude, setLongitude] = useState(user.longitude || null);
    const [password, setPassword] = useState('');
    const [profileImage, setProfileImage] = useState(user.profilePicture || null);
    const [showBloodGroupPicker, setShowBloodGroupPicker] = useState(false);
    const [cnic, setCnic] = useState(user.cnic || '');
    const [bloodReport, setBloodReport] = useState(user.bloodReport || '');
    const [loading, setLoading] = useState(false);
    const [gettingLocation, setGettingLocation] = useState(false);

    const fetchLocation = async () => {
        setGettingLocation(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Permission to access location was denied');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLatitude(location.coords.latitude);
            setLongitude(location.coords.longitude);

            // Reverse geocode
            let address = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
            });

            if (address.length > 0) {
                const locObj = address[0];
                const area = locObj.city || locObj.subregion || locObj.region || "Unknown Area";
                setLocation(area);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to get location');
            console.log(error);
        } finally {
            setGettingLocation(false);
        }
    };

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
    
    const pickReportImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled) {
            setBloodReport(`data:image/jpeg;base64,${result.assets[0].base64}`);
        }
    };

    const handleUpdate = async () => {
        if (!name || !location) {
            Alert.alert('Error', 'Name and Location are required');
            return;
        }

        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');
            const updateData = {
                name,
                email,
                phone,
                location,
                latitude,
                longitude,
                bloodGroup,
                profilePicture: profileImage,
                bloodReport: bloodReport,
                cnic: cnic
            };
            
            if (password) {
                updateData.password = password;
            }

            await authService.updateUserProfile(token, updateData);
            Alert.alert('Success', 'Profile updated successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Update Error:', error);
            Alert.alert('Update Failed', error.msg || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const content = (
        <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={28} color="#D32F2F" />
                </TouchableOpacity>
                <Text style={styles.title}>Edit Profile</Text>
            </View>

            <View style={styles.profileContainer}>
                <TouchableOpacity style={styles.profileCircle} activeOpacity={0.7} onPress={pickImage}>
                    {profileImage ? (
                        <Image source={{ uri: profileImage }} style={styles.profileImage} />
                    ) : (
                        <Ionicons name="camera" size={36} color="#D32F2F" />
                    )}
                    <View style={styles.plusBadge}>
                        <Ionicons name="pencil" size={16} color="#FFF" />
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
                    <Ionicons name="card-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="CNIC (13 digits)"
                        value={cnic}
                        onChangeText={setCnic}
                        keyboardType="number-pad"
                        maxLength={13}
                        placeholderTextColor="#999"
                    />
                </View>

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
                    <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="City, Area (Location)"
                        value={location}
                        onChangeText={setLocation}
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity onPress={fetchLocation} disabled={gettingLocation}>
                        {gettingLocation ? (
                            <ActivityIndicator size="small" color="#D32F2F" />
                        ) : (
                            <Ionicons name="locate" size={24} color="#D32F2F" />
                        )}
                    </TouchableOpacity>
                </View>
                
                <TouchableOpacity 
                    style={[styles.inputContainer, { height: 100, paddingVertical: 10 }]} 
                    activeOpacity={0.8}
                    onPress={pickReportImage}
                >
                    <Ionicons name="document-text-outline" size={20} color="#D32F2F" style={styles.inputIcon} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.pickerLabel}>Blood Report Image</Text>
                        <Text style={[styles.pickerValue, { fontSize: 14, marginTop: 4 }]} numberOfLines={1}>
                            {bloodReport ? "Report Image Selected" : "Click to select report image"}
                        </Text>
                    </View>
                    {bloodReport ? (
                        <Image source={{ uri: bloodReport }} style={{ width: 60, height: 60, borderRadius: 8 }} />
                    ) : (
                        <Ionicons name="image-outline" size={24} color="#D32F2F" />
                    )}
                </TouchableOpacity>

                <View style={[styles.inputContainer, { marginTop: 20 }]}>
                    <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="New Password (leave empty to keep same)"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={true}
                        placeholderTextColor="#999"
                    />
                </View>

                <TouchableOpacity
                    style={[styles.saveButton, loading && styles.disabledButton]}
                    onPress={handleUpdate}
                    disabled={loading}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    )}
                </TouchableOpacity>
            </View>

            <Modal visible={showBloodGroupPicker} transparent animationType="fade">
                <TouchableOpacity 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                    onPress={() => setShowBloodGroupPicker(false)}
                >
                    <View style={styles.modalContent}>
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
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            {Platform.OS === 'ios' ? (
                <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>{content}</KeyboardAvoidingView>
            ) : content}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: 24, paddingVertical: 40 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 30, position: 'relative' },
    backButton: { position: 'absolute', left: 0, padding: 5 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' },
    profileContainer: { alignItems: 'center', marginBottom: 30 },
    profileCircle: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    profileImage: { width: 110, height: 110, borderRadius: 55 },
    plusBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#D32F2F', borderRadius: 15, width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
    formContainer: { width: '100%' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, marginBottom: 16, paddingHorizontal: 16, height: 56, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    inputIcon: { marginRight: 12 },
    input: { flex: 1, fontSize: 16, color: '#333' },
    pickerLabel: { flex: 1, fontSize: 16, color: '#999' },
    pickerValue: { fontSize: 18, color: '#D32F2F', fontWeight: 'bold', marginRight: 10 },
    saveButton: { backgroundColor: '#D32F2F', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10, elevation: 4, shadowColor: '#D32F2F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    disabledButton: { backgroundColor: '#E57373' },
    saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, width: '85%' },
    modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
    bloodGroupItem: { flex: 1, margin: 5, height: 45, borderRadius: 10, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
    bloodGroupItemSelected: { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#D32F2F' },
    bloodGroupText: { fontSize: 15, color: '#666' },
    bloodGroupTextSelected: { color: '#D32F2F', fontWeight: 'bold' }
});
