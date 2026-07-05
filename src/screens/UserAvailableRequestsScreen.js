import React, { useState, useCallback, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { requestService, authService } from '../services/api';
import { getDistance } from 'geolib';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationContext } from '../context/NotificationContext';

export default function UserAvailableRequestsScreen({ navigation }) {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [userLastDonation, setUserLastDonation] = useState(null);
    const [viewMode, setViewMode] = useState('available');
    const [selectedReport, setSelectedReport] = useState(null);
    const [showReportModal, setShowReportModal] = useState(false);
    const { unreadCount } = useContext(NotificationContext);

    const maskCNIC = (cnic) => {
        if (!cnic) return 'N/A';
        const clean = cnic.toString().replace(/-/g, '');
        if (clean.length !== 13) return cnic;
        
        // Format: 35202-1234567-8 -> Masked: 35202-12*****-8
        return `${clean.substring(0, 5)}-${clean.substring(5, 7)}*****-${clean.substring(12, 13)}`;
    };

    const fetchRequests = async (isRefreshing = false) => {
        if (isRefreshing) setRefreshing(true);
        else setLoading(true);

        try {
            const token = await AsyncStorage.getItem('token');
            const user = await authService.getMe(token);
            setCurrentUserId(user._id || user.id);
            setUserLastDonation(user.lastDonationDate);
            setUserRole(user.hospitalName ? 'hospital' : 'donor');
            
            let data;
            if (viewMode === 'mine') {
                data = await requestService.getMyRequests(token);
            } else {
                data = await requestService.getAllRequests({}, token);
            }
            
            const processedRequests = data.map(req => {
                let distanceStr = 'N/A';
                if (user.latitude && user.longitude && req.latitude && req.longitude) {
                    try {
                        const distMeters = getDistance(
                            { latitude: user.latitude, longitude: user.longitude },
                            { latitude: req.latitude, longitude: req.longitude }
                        );
                        distanceStr = (distMeters / 1000).toFixed(1) + ' km';
                    } catch (err) {}
                }
                return {
                    ...req,
                    distance: distanceStr,
                    postedTime: timeSince(req.createdAt)
                };
            });
            setRequests(processedRequests);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const timeSince = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " yrs ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " mos ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hrs ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " mins ago";
        return Math.floor(seconds) + " secs ago";
    };

    React.useEffect(() => {
        fetchRequests();
    }, [viewMode]);

    const onRefresh = useCallback(() => {
        fetchRequests(true);
    }, [viewMode]);

    const handleAcceptRequest = async (requestId) => {
        try {
            const token = await AsyncStorage.getItem('token');
            await requestService.acceptRequest(requestId, token);
            setRequests(requests.filter(r => r._id !== requestId));
            Alert.alert('Success', 'Request accepted');
            // Optimistically update last donation date
            setUserLastDonation(new Date().toISOString());
        } catch (error) {
            const msg = error.response?.data?.msg || 'Failed to accept';
            Alert.alert('Cannot Donate', msg);
        }
    };

    const handleDeclineRequest = async (requestId) => {
        try {
            const token = await AsyncStorage.getItem('token');
            await requestService.declineRequest(requestId, token);
            setRequests(requests.filter(r => r._id !== requestId));
        } catch (error) {
            Alert.alert('Error', 'Failed to decline');
        }
    };

    const handleDeleteRequest = (requestId) => {
        Alert.alert('Delete Request', 'Are you sure you want to delete this blood request?', [
            { text: 'Cancel', style: 'cancel' },
            { 
                text: 'Delete', 
                style: 'destructive', 
                onPress: async () => {
                    try {
                        const token = await AsyncStorage.getItem('token');
                        await requestService.deleteRequest(requestId, token);
                        setRequests(requests.filter(r => r._id !== requestId));
                        Alert.alert('Success', 'Request deleted');
                    } catch (error) {
                        Alert.alert('Error', 'Failed to delete request');
                    }
                }
            }
        ]);
    };

    const renderRequestItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.hospitalInfo}>
                    <Text style={styles.hospitalName}>{item.hospitalName}</Text>
                    <Text style={styles.locationText}>
                        <Ionicons name="location" size={12} color="#666" /> {item.location}
                    </Text>
                </View>
                <View style={[
                    styles.urgencyBadge,
                    item.status === 'Fulfilled' ? styles.badgeFulfilled :
                        item.urgency === 'Critical' ? styles.badgeCritical :
                            item.urgency === 'High' ? styles.badgeHigh : styles.badgeNormal
                ]}>
                    <Text style={styles.urgencyText}>{item.status === 'Fulfilled' ? 'FULFILLED' : item.urgency}</Text>
                </View>
            </View>

            <View style={styles.bloodInfoContainer}>
                <View style={[styles.bloodGroupCircle, item.status === 'Fulfilled' && { backgroundColor: '#4CAF50' }]}>
                    <Text style={styles.bloodGroupText}>{item.bloodGroup}</Text>
                </View>
                <View style={styles.infoDetails}>
                    <Text style={styles.unitsText}>{item.units} Units Required</Text>
                    <Text style={styles.postedTime}>Posted {item.postedTime}</Text>
                </View>
                <View style={styles.distanceContainer}>
                    <MaterialCommunityIcons name="map-marker-distance" size={16} color="#666" />
                    <Text style={styles.distanceText}>{item.distance}</Text>
                </View>
            </View>

            {userRole === 'hospital' ? (
                <View style={styles.hospitalActionContainer}>
                    {item.hospitalId === currentUserId ? (
                        <>
                            <TouchableOpacity 
                                style={[styles.actionButton, { backgroundColor: '#FFA000' }]} 
                                onPress={() => navigation.navigate('EditBloodRequest', { request: item })}
                            >
                                <Ionicons name="pencil" size={18} color="#FFF" />
                                <Text style={styles.actionButtonText}> Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.actionButton, styles.declineButton]} 
                                onPress={() => handleDeleteRequest(item._id)}
                            >
                                <Ionicons name="trash" size={18} color="#FFF" />
                                <Text style={styles.actionButtonText}> Delete</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        item.status === 'Open' && (
                            <>
                                <TouchableOpacity style={[styles.actionButton, styles.declineButton]} onPress={() => handleDeclineRequest(item._id)}>
                                    <Text style={styles.actionButtonText}>Decline</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionButton, styles.acceptButton]} onPress={() => handleAcceptRequest(item._id)}>
                                    <Text style={styles.actionButtonText}>Accept</Text>
                                </TouchableOpacity>
                            </>
                        )
                    )}
                </View>
            ) : (
                item.status === 'Open' && (
                    (() => {
                        let remainingDays = 0;
                        if (userLastDonation) {
                            const diffTime = new Date().getTime() - new Date(userLastDonation).getTime();
                            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                            if (diffDays < 90) {
                                remainingDays = 90 - diffDays;
                            }
                        }
                        
                        if (remainingDays > 0) {
                            return (
                                <View style={styles.disabledDonateContainer}>
                                    <TouchableOpacity style={[styles.donateButton, styles.disabledButton]} disabled={true}>
                                        <Text style={styles.donateButtonText}>Cannot Donate Yet</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.remainingDaysText}>Available in {remainingDays} days</Text>
                                </View>
                            );
                        }

                        return (
                            <TouchableOpacity style={styles.donateButton} onPress={() => handleAcceptRequest(item._id)}>
                                <Text style={styles.donateButtonText}>Donate Now</Text>
                            </TouchableOpacity>
                        );
                    })()
                )
            )}

            {/* Donor Details Card - Only visible to the Hospital that posted the request */}
            {item.status === 'Fulfilled' && userRole === 'hospital' && item.hospitalId === currentUserId && item.acceptedBy && (
                <View style={styles.donorInfoCard}>
                    <View style={styles.donorInfoHeader}>
                        <Ionicons name="person-circle" size={24} color="#C62828" />
                        <Text style={styles.donorInfoTitle}>Donor Contact Information</Text>
                    </View>
                    
                    <View style={styles.donorDetailRow}>
                        <Ionicons name="person" size={16} color="#666" />
                        <Text style={styles.donorDetailLabel}>Name:</Text>
                        <Text style={styles.donorDetailValue}>{item.acceptedBy.name}</Text>
                    </View>

                    <View style={styles.donorDetailRow}>
                        <Ionicons name="call" size={16} color="#666" />
                        <Text style={styles.donorDetailLabel}>Phone:</Text>
                        <Text style={styles.donorDetailValue}>{item.acceptedBy.phone || 'Not provided'}</Text>
                    </View>

                    <View style={styles.donorDetailRow}>
                        <Ionicons name="card" size={16} color="#666" />
                        <Text style={styles.donorDetailLabel}>CNIC:</Text>
                        <Text style={styles.donorDetailValue}>{maskCNIC(item.acceptedBy.cnic)}</Text>
                    </View>

                    <View style={styles.donorDetailRow}>
                        <Ionicons name="location" size={16} color="#666" />
                        <Text style={styles.donorDetailLabel}>Location:</Text>
                        <Text style={styles.donorDetailValue}>{item.acceptedBy.location || 'Not provided'}</Text>
                    </View>

                    {item.acceptedBy.bloodReport && (
                        <TouchableOpacity 
                            style={styles.viewReportButton}
                            onPress={() => {
                                setSelectedReport(item.acceptedBy.bloodReport);
                                setShowReportModal(true);
                            }}
                        >
                            <Ionicons name="document-text" size={18} color="#FFF" />
                            <Text style={styles.viewReportButtonText}>View Blood Report</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Blood Requests</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                    <View>
                        <Ionicons name="notifications" size={24} color="#C62828" />
                        {unreadCount > 0 && (
                            <View style={styles.badgeContainer}>
                                <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </View>

            {userRole === 'hospital' && (
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tab, viewMode === 'available' && styles.activeTab]} 
                        onPress={() => setViewMode('available')}
                    >
                        <Text style={[styles.tabText, viewMode === 'available' && styles.activeTabText]}>Available</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tab, viewMode === 'mine' && styles.activeTab]} 
                        onPress={() => setViewMode('mine')}
                    >
                        <Text style={[styles.tabText, viewMode === 'mine' && styles.activeTabText]}>My Requests</Text>
                    </TouchableOpacity>
                </View>
            )}

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#C62828" />
                </View>
            ) : (
                <FlatList
                    data={requests}
                    renderItem={renderRequestItem}
                    keyExtractor={item => item._id || item.id}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#C62828']} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="information-circle-outline" size={48} color="#CCC" />
                            <Text style={styles.emptyText}>No requests found</Text>
                        </View>
                    }
                />
            )}

            {/* Blood Report Modal */}
            {showReportModal && (
                <Modal visible={showReportModal} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Donor Blood Report</Text>
                                <TouchableOpacity onPress={() => setShowReportModal(false)}>
                                    <Ionicons name="close-circle" size={32} color="#C62828" />
                                </TouchableOpacity>
                            </View>
                            <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
                                <Image 
                                    source={{ uri: selectedReport }} 
                                    style={styles.reportImage} 
                                    resizeMode="contain" 
                                />
                                <TouchableOpacity 
                                    style={styles.downloadButton}
                                    onPress={() => Alert.alert('Download', 'Report download started...')}
                                >
                                    <Ionicons name="download-outline" size={20} color="#FFF" />
                                    <Text style={styles.downloadButtonText}>Download Report</Text>
                                </TouchableOpacity>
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
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 20,
        backgroundColor: '#FFF',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1A1A1A',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#C62828',
    },
    tabText: {
        fontSize: 15,
        color: '#666',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#C62828',
        fontWeight: 'bold',
    },
    listContainer: {
        padding: 15,
    },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    hospitalName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#333',
    },
    locationText: {
        fontSize: 13,
        color: '#666',
        marginTop: 4,
    },
    urgencyBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeCritical: {
        backgroundColor: '#FFEBEE',
    },
    badgeHigh: {
        backgroundColor: '#FFF3E0',
    },
    badgeNormal: {
        backgroundColor: '#E8F5E9',
    },
    badgeFulfilled: {
        backgroundColor: '#E3F2FD',
    },
    urgencyText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#444',
    },
    bloodInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        backgroundColor: '#F8F9FA',
        padding: 12,
        borderRadius: 12,
    },
    bloodGroupCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#D32F2F',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    bloodGroupText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoDetails: {
        flex: 1,
    },
    unitsText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    postedTime: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    distanceContainer: {
        alignItems: 'center',
    },
    distanceText: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    donateButton: {
        backgroundColor: '#C62828',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    donateButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledDonateContainer: {
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#9E9E9E',
        width: '100%',
    },
    remainingDaysText: {
        marginTop: 5,
        color: '#D32F2F',
        fontSize: 13,
        fontWeight: '500',
    },
    hospitalActionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 5,
    },
    actionButton: {
        flex: 1,
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        marginHorizontal: 5,
    },
    acceptButton: {
        backgroundColor: '#4CAF50',
    },
    declineButton: {
        backgroundColor: '#F44336',
    },
    actionButtonText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    emptyContainer: {
        marginTop: 100,
        alignItems: 'center',
    },
    emptyText: {
        marginTop: 10,
        fontSize: 16,
        color: '#999',
    },
    // Donor Info Card
    donorInfoCard: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    donorInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    donorInfoTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#C62828',
        marginLeft: 8,
    },
    donorDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    donorDetailLabel: {
        fontSize: 13,
        color: '#666',
        width: 70,
        marginLeft: 8,
    },
    donorDetailValue: {
        fontSize: 13,
        color: '#333',
        fontWeight: '500',
        flex: 1,
    },
    viewReportButton: {
        backgroundColor: '#1976D2',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 8,
        marginTop: 10,
    },
    viewReportButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#FFF',
        width: '92%',
        height: '85%',
        borderRadius: 20,
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#212121',
    },
    reportImage: {
        width: '100%',
        height: 450,
        borderRadius: 10,
        backgroundColor: '#F5F5F5',
    },
    downloadButton: {
        backgroundColor: '#43A047',
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
        marginTop: 20,
        alignItems: 'center',
    },
    downloadButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        marginLeft: 8,
    },
    badgeContainer: {
        position: 'absolute',
        right: -6,
        top: -6,
        backgroundColor: '#C62828',
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFF',
    },
    badgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    }
});
