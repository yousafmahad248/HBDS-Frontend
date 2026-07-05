import React, { useState, useEffect, useCallback, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { NotificationContext } from '../context/NotificationContext';

export default function HospitalProfileScreen({ navigation }) {
    const [hospital, setHospital] = useState(null);
    const [loading, setLoading] = useState(true);
    const { unreadCount } = useContext(NotificationContext);

    const loadHospitalData = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                navigation.replace('Login', { role: 'hospital' });
                return;
            }
            const data = await authService.getMe(token);
            setHospital(data);
        } catch (error) {
            console.error('Error fetching hospital Profile:', error);
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('userRole');
            navigation.replace('Login', { role: 'hospital' });
            Alert.alert('Session Expired', 'Please login again.');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadHospitalData();
        }, [])
    );

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { 
                text: 'Logout', 
                style: 'destructive',
                onPress: async () => {
                    await AsyncStorage.removeItem('token');
                    await AsyncStorage.removeItem('userRole');
                    // Based on user request: navigate directly to the hospital login screen
                    navigation.replace('Login', { role: 'hospital' });
                }
            }
        ]);
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#C62828" />
            </View>
        );
    }

    if (!hospital) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ marginBottom: 20, fontSize: 16 }}>Hospital data not found.</Text>
                <TouchableOpacity
                    style={[styles.actionButton, { paddingHorizontal: 30 }]}
                    onPress={async () => {
                        try {
                            await AsyncStorage.removeItem('token');
                            await AsyncStorage.removeItem('userRole');
                            navigation.replace('Login', { role: 'hospital' });
                        } catch (e) {
                            console.error(e);
                        }
                    }}
                >
                    <Text style={styles.actionButtonText}>Back to Login</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* Header / Top Section */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                        <View>
                            <Ionicons name="notifications" size={24} color="#FFF" />
                            {unreadCount > 0 && (
                                <View style={styles.badgeContainer}>
                                    <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Hospital Profile</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('EditHospitalProfile', { hospital })}>
                        <MaterialCommunityIcons name="pencil-outline" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                        {hospital.profilePicture ? (
                            <Image source={{ uri: hospital.profilePicture }} style={styles.avatarImage} />
                        ) : (
                            <FontAwesome5 name="hospital" size={50} color="#C62828" />
                        )}
                    </View>
                    <Text style={styles.userName}>{hospital.hospitalName || "Unknown Hospital"}</Text>
                    <Text style={styles.userLocation}>
                        <Ionicons name="location-sharp" size={14} color="#FFEBEE" /> {hospital.location || "Location not set"}
                    </Text>
                </View>
            </View>

            {/* Stats Section */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>Posted</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>Fulfilled</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>Pending</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.contentContainer}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Hospital Information</Text>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="email-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Email</Text>
                            <Text style={styles.infoValue}>{hospital.email}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="phone-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Phone</Text>
                            <Text style={styles.infoValue}>{hospital.phone || "Not provided"}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="web" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Website</Text>
                            <Text style={styles.infoValue}>{hospital.website || "Not provided"}</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('HospitalRequestPost')}
                >
                    <Text style={styles.actionButtonText}>Post New Request</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={() => navigation.navigate('AvailableRequests')}
                >
                    <Text style={styles.secondaryButtonText}>Manage Requests</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.logoutButton]}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        backgroundColor: '#C62828',
        paddingTop: 50,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    profileInfo: {
        alignItems: 'center',
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 4,
        borderColor: '#FFEBEE',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    userName: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    userLocation: {
        color: '#FFEBEE',
        fontSize: 14,
        marginTop: 5,
        textAlign: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginTop: -25,
        borderRadius: 15,
        paddingVertical: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#C62828',
    },
    statLabel: {
        fontSize: 12,
        color: '#757575',
    },
    statDivider: {
        width: 1,
        height: '60%',
        backgroundColor: '#E0E0E0',
    },
    contentContainer: {
        padding: 20,
    },
    section: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#212121',
        marginBottom: 15,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    infoTextContainer: {
        marginLeft: 15,
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: '#9E9E9E',
    },
    infoValue: {
        fontSize: 16,
        color: '#424242',
    },
    actionButton: {
        backgroundColor: '#C62828',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
    },
    actionButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#C62828',
    },
    secondaryButtonText: {
        color: '#C62828',
        fontSize: 16,
        fontWeight: 'bold',
    },
    logoutButton: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#757575',
    },
    logoutButtonText: {
        color: '#757575',
        fontSize: 16,
        fontWeight: 'bold',
    },
    badgeContainer: {
        position: 'absolute',
        right: -6,
        top: -6,
        backgroundColor: '#FFF',
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#C62828',
    },
    badgeText: {
        color: '#C62828',
        fontSize: 10,
        fontWeight: 'bold',
    }
});
