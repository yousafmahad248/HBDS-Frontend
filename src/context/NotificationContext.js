import React, { createContext, useState, useEffect, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { socketService } from '../services/socketService';
import { notificationService, authService } from '../services/api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [expoPushToken, setExpoPushToken] = useState('');
  const [toastNotification, setToastNotification] = useState(null);

  const registerForPushNotificationsAsync = async () => {
    let token;
    try {
      if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== 'granted') {
          console.log('Failed to get push token for push notification!');
          return;
        }
        token = (await Notifications.getExpoPushTokenAsync({
          projectId: '26400582-1f29-41c5-b1d6-a02f26bdf9dd'
        })).data;
        setExpoPushToken(token);
      } else {
        console.log('Must use physical device for Push Notifications');
      }

      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
    } catch (error) {
      console.error('Error getting push token:', error);
    }

    return token;
  };

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const data = await notificationService.getNotifications(token);
      setNotifications(data);
      const unread = data.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const initializeNotifications = useCallback(async () => {
    try {
      const pushToken = await registerForPushNotificationsAsync();

      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');

      if (token && userStr) {
        const user = JSON.parse(userStr);
        // Connect socket
        socketService.connect(user.id || user._id);

        // Listen for new socket notifications
        socketService.onNewNotification((newNotif) => {
          setNotifications(prev => [newNotif, ...prev]);
          setUnreadCount(prev => prev + 1);
          setToastNotification(newNotif); // Trigger toast
        });

        // Send push token to backend if available
        if (pushToken) {
          try {
            await authService.savePushToken(pushToken, token);
          } catch (e) {
            console.error('Failed to save push token', e);
          }
        }

        // Fetch initial notifications
        fetchNotifications();
      }
    } catch (error) {
      console.error('Error in initializeNotifications:', error);
    }
  }, []);

  useEffect(() => {
    initializeNotifications();

    // Handle push notifications when app is foregrounded
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      // You can handle foreground push notifications here if needed, 
      // but our socket already triggers the custom toast.
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      // Handle user tapping on push notification from background/closed state
      // e.g., navigate to Notification screen
      console.log('Tapped Push Notification:', response);
    });

    return () => {
      socketService.disconnect();
      Notifications.removeNotificationSubscription(notificationListener);
      Notifications.removeNotificationSubscription(responseListener);
    };
  }, [initializeNotifications]);

  const markAsRead = async (id) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await notificationService.markAsRead(id, token);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await notificationService.markAllAsRead(token);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Mark all as read error:', error);
    }
  };

  const hideToast = useCallback(() => {
    setToastNotification(null);
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      toastNotification,
      hideToast,
      initializeNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
