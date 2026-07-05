import React, { useState, useEffect, useCallback, useContext } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Modal } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { authService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { NotificationContext } from '../context/NotificationContext';

export default function UserProfileScreen({ navigation }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showFullReport, setShowFullReport] = useState(false);
    const { unreadCount } = useContext(NotificationContext);

    const loadUserData = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                navigation.replace('Login');
                return;
            }
            const data = await authService.getMe(token);
            setUser(data);
        } catch (error) {
            console.error('Error fetching user:', error);
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('userRole');
            navigation.replace('RoleSelection');
            Alert.alert('Session Expired', 'Please login again.');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadUserData();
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
                    navigation.replace('Welcome');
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

    if (!user) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ marginBottom: 20, fontSize: 16 }}>User data not found.</Text>
                <TouchableOpacity
                    style={[styles.actionButton, { paddingHorizontal: 30 }]}
                    onPress={async () => {
                        try {
                            await AsyncStorage.removeItem('token');
                            await AsyncStorage.removeItem('userRole');
                            navigation.replace('RoleSelection');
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
                    <Text style={styles.headerTitle}>Profile</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('EditDonorProfile', { user })}>
                        <MaterialCommunityIcons name="account-edit" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                        {user.profilePicture ? (
                            <Image source={{ uri: user.profilePicture }} style={styles.avatarImage} />
                        ) : (
                            <MaterialCommunityIcons name="account" size={60} color="#C62828" />
                        )}
                    </View>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userLocation}>
                        <Ionicons name="location-sharp" size={14} color="#FFEBEE" /> {user.location || "Location not set"}
                    </Text>
                </View>
            </View>

            {/* Stats Section */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{user.bloodGroup || "N/A"}</Text>
                    <Text style={styles.statLabel}>Blood Type</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>Donated</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>-</Text>
                    <Text style={styles.statLabel}>Since Last</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.contentContainer}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="email-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Email</Text>
                            <Text style={styles.infoValue}>{user.email}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="phone-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Phone</Text>
                            <Text style={styles.infoValue}>{user.phone || "Not provided"}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="calendar-clock" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Last Donation</Text>
                            <Text style={styles.infoValue}>No record</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="card-account-details-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>CNIC</Text>
                            <Text style={styles.infoValue}>{user.cnic || "Not provided"}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="file-document-outline" size={20} color="#666" />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Blood Report</Text>
                            {user.bloodReport ? (
                                <TouchableOpacity onPress={() => setShowFullReport(true)}>
                                    <Text style={[styles.infoValue, { color: '#C62828', fontWeight: 'bold' }]}>View Report</Text>
                                </TouchableOpacity>
                            ) : (
                                <Text style={styles.infoValue}>Not uploaded</Text>
                            )}
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('AvailableRequests')}
                >
                    <Text style={styles.actionButtonText}>See Available Requests</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.logoutButton]}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>

            </ScrollView>

            {/* Blood Report View Modal */}
            {user && user.bloodReport && (
                <Modal visible={showFullReport} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Blood Report</Text>
                                <TouchableOpacity onPress={() => setShowFullReport(false)}>
                                    <Ionicons name="close-circle" size={30} color="#C62828" />
                                </TouchableOpacity>
                            </View>
                            <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
                                <Image 
                                    source={{ uri: user.bloodReport }} 
                                    style={styles.fullReportImage} 
                                    resizeMode="contain" 
                                />
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            )}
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
        fontSize: 24,
        fontWeight: 'bold',
    },
    userLocation: {
        color: '#FFEBEE',
        fontSize: 14,
        marginTop: 5,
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
    logoutButton: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#C62828',
    },
    logoutButtonText: {
        color: '#C62828',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Modal Styles for Blood Report
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#FFF',
        width: '90%',
        height: '80%',
        borderRadius: 20,
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#212121',
    },
    fullReportImage: {
        width: '100%',
        height: 500,
        borderRadius: 10,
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
