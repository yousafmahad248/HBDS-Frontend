import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, ActivityIndicator, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditHospitalProfileScreen({ route, navigation }) {
    const { hospital } = route.params;

    const [hospitalName, setHospitalName] = useState(hospital.hospitalName || '');
    const [email, setEmail] = useState(hospital.email || '');
    const [phone, setPhone] = useState(hospital.phone || '');
    const [location, setLocation] = useState(hospital.location || '');
    const [latitude, setLatitude] = useState(hospital.latitude || null);
    const [longitude, setLongitude] = useState(hospital.longitude || null);
    const [website, setWebsite] = useState(hospital.website || '');
    const [password, setPassword] = useState('');
    const [profileImage, setProfileImage] = useState(hospital.profilePicture || null);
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

    const handleUpdate = async () => {
        if (!hospitalName || !location) {
            Alert.alert('Error', 'Hospital Name and Location are required');
            return;
        }

        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');
            const updateData = {
                hospitalName,
                email,
                phone,
                location,
                latitude,
                longitude,
                website,
                profilePicture: profileImage
            };
            
            if (password) {
                updateData.password = password;
            }

            await authService.updateUserProfile(token, updateData);
            Alert.alert('Success', 'Hospital Profile updated successfully', [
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
                <Text style={styles.title}>Edit Hospital Profile</Text>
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
                    <Ionicons name="business-outline" size={20} color="#666" style={styles.inputIcon} />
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
                        placeholder="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="globe-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Website (e.g. www.hospital.com)"
                        value={website}
                        onChangeText={setWebsite}
                        keyboardType="url"
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />
                </View>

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
    saveButton: { backgroundColor: '#D32F2F', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10, elevation: 4, shadowColor: '#D32F2F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    disabledButton: { backgroundColor: '#E57373' },
    saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
