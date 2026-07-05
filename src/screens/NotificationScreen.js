import React, { useState, useCallback, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Modal, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NotificationContext } from '../context/NotificationContext';

export default function NotificationScreen({ navigation }) {
    const { notifications, fetchNotifications, markAsRead, markAllAsRead } = useContext(NotificationContext);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedDonor, setSelectedDonor] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchNotifications();
        setRefreshing(false);
    }, [fetchNotifications]);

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

    const renderNotificationItem = ({ item }) => (
        <TouchableOpacity 
            style={[styles.notificationCard, !item.isRead && styles.unreadCard]} 
            onPress={() => !item.isRead && markAsRead(item._id)}
        >
            <View style={styles.iconContainer}>
                <View style={[styles.iconCircle, { backgroundColor: getIconColor(item.type) }]}>
                    <Ionicons name={getIconName(item.type)} size={24} color="#FFF" />
                </View>
                {!item.isRead && <View style={styles.unreadDot} />}
            </View>
            <View style={styles.textContainer}>
                <Text style={[styles.notificationTitle, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
                <Text style={styles.notificationMessage}>{item.message}</Text>
                <Text style={styles.notificationTime}>{timeSince(item.createdAt)}</Text>
                
                {item.type === 'REQUEST_ACCEPTED' && item.donorDetails && (
                    <TouchableOpacity 
                        style={styles.viewDetailsButton}
                        onPress={() => {
                            setSelectedDonor(item.donorDetails);
                            setShowModal(true);
                            if (!item.isRead) markAsRead(item._id);
                        }}
                    >
                        <Text style={styles.viewDetailsButtonText}>View Donor Details</Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );

    const getIconName = (type) => {
        switch (type) {
            case 'BLOOD_REQUEST': return 'water';
            case 'REQUEST_ACCEPTED': return 'checkmark-circle';
            case 'REQUEST_ESCALATED': return 'alert-circle';
            default: return 'notifications';
        }
    };

    const getIconColor = (type) => {
        switch (type) {
            case 'BLOOD_REQUEST': return '#C62828';
            case 'REQUEST_ACCEPTED': return '#4CAF50';
            case 'REQUEST_ESCALATED': return '#FF9800';
            default: return '#757575';
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity onPress={markAllAsRead}>
                    <Text style={styles.markAllText}>Mark all as read</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={notifications}
                renderItem={renderNotificationItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContainer}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#C62828']} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="notifications-off-outline" size={64} color="#CCC" />
                        <Text style={styles.emptyText}>No notifications yet</Text>
                    </View>
                }
            />

            {selectedDonor && (
                <Modal visible={showModal} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Donor Details</Text>
                                <TouchableOpacity onPress={() => setShowModal(false)}>
                                    <Ionicons name="close-circle" size={30} color="#C62828" />
                                </TouchableOpacity>
                            </View>
                            <ScrollView contentContainerStyle={styles.modalScroll}>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Name:</Text>
                                    <Text style={styles.infoValue}>{selectedDonor.name}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Phone:</Text>
                                    <Text style={styles.infoValue}>{selectedDonor.phone || 'Not provided'}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Email:</Text>
                                    <Text style={styles.infoValue}>{selectedDonor.email}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Location:</Text>
                                    <Text style={styles.infoValue}>{selectedDonor.location || 'Not provided'}</Text>
                                </View>
                                
                                {selectedDonor.bloodReport ? (
                                    <View style={styles.reportContainer}>
                                        <Text style={styles.reportTitle}>Blood Report:</Text>
                                        <Image 
                                            source={{ uri: selectedDonor.bloodReport }} 
                                            style={styles.reportImage} 
                                            resizeMode="contain" 
                                        />
                                    </View>
                                ) : (
                                    <Text style={styles.noReportText}>No blood report uploaded.</Text>
                                )}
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
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A1A',
    },
    markAllText: {
        color: '#C62828',
        fontSize: 12,
        fontWeight: '600',
    },
    listContainer: {
        paddingVertical: 10,
    },
    notificationCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        padding: 15,
        marginHorizontal: 15,
        marginVertical: 5,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    unreadCard: {
        backgroundColor: '#FFF5F5',
        borderLeftWidth: 4,
        borderLeftColor: '#C62828',
    },
    iconContainer: {
        position: 'relative',
        marginRight: 15,
        justifyContent: 'center',
    },
    iconCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#C62828',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    textContainer: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 2,
    },
    unreadTitle: {
        color: '#000',
        fontWeight: 'bold',
    },
    notificationMessage: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    notificationTime: {
        fontSize: 11,
        color: '#999',
        marginTop: 5,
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
    viewDetailsButton: {
        marginTop: 10,
        backgroundColor: '#FFEBEE',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    viewDetailsButtonText: {
        color: '#C62828',
        fontSize: 12,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#FFF',
        width: '90%',
        maxHeight: '85%',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingBottom: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#212121',
    },
    modalScroll: {
        paddingBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    infoLabel: {
        width: 80,
        fontSize: 14,
        fontWeight: 'bold',
        color: '#757575',
    },
    infoValue: {
        flex: 1,
        fontSize: 14,
        color: '#212121',
    },
    reportContainer: {
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 15,
    },
    reportTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#212121',
        marginBottom: 10,
    },
    reportImage: {
        width: '100%',
        height: 400,
        borderRadius: 10,
        backgroundColor: '#F5F5F5',
    },
    noReportText: {
        marginTop: 20,
        fontSize: 14,
        fontStyle: 'italic',
        color: '#999',
        textAlign: 'center',
    }
});
