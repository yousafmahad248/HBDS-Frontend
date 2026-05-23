import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { notificationService } from '../services/api';
import { socketService } from '../services/socketService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function NotificationScreen({ navigation }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = async (isRefreshing = false) => {
        if (isRefreshing) setRefreshing(true);
        else setLoading(true);

        try {
            const token = await AsyncStorage.getItem('token');
            const data = await notificationService.getNotifications(token);
            setNotifications(data);
        } catch (error) {
            console.error('Fetch notifications error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            const token = await AsyncStorage.getItem('token');
            await notificationService.markAsRead(id, token);
            setNotifications(notifications.map(n => 
                n._id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.error('Mark as read error:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            await notificationService.markAllAsRead(token);
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Mark all as read error:', error);
        }
    };

    React.useEffect(() => {
        fetchNotifications();

        const setupSocket = async () => {
            const userStr = await AsyncStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                socketService.connect(user.id || user._id);
                socketService.onNewNotification((newNotif) => {
                    setNotifications(prev => [newNotif, ...prev]);
                });
            }
        };

        setupSocket();

        return () => {
            // Optional: disconnect or just remove listener
            // socketService.disconnect(); 
        };
    }, []);

    const onRefresh = useCallback(() => {
        fetchNotifications(true);
    }, []);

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
            onPress={() => !item.isRead && handleMarkAsRead(item._id)}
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
                <TouchableOpacity onPress={handleMarkAllAsRead}>
                    <Text style={styles.markAllText}>Mark all as read</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#C62828" />
                </View>
            ) : (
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
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
});
