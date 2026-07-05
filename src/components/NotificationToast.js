import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function NotificationToast({ notification, onHide }) {
    const slideAnim = useRef(new Animated.Value(-100)).current;
    const navigation = useNavigation();

    useEffect(() => {
        if (notification) {
            // Slide in
            Animated.spring(slideAnim, {
                toValue: 50, // drop down to Y=50
                useNativeDriver: true,
                friction: 8,
            }).start();

            // Auto hide after 4 seconds
            const timer = setTimeout(() => {
                hide();
            }, 4000);

            return () => clearTimeout(timer);
        }
    }, [notification]);

    const hide = () => {
        Animated.timing(slideAnim, {
            toValue: -150,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            if (onHide) onHide();
        });
    };

    const handlePress = () => {
        hide();
        // Assuming your main navigator has a 'Notifications' route
        try {
            navigation.navigate('Notifications');
        } catch (e) {
            console.log('Navigation to Notifications failed:', e);
        }
    };

    if (!notification) return null;

    return (
        <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity activeOpacity={0.9} style={styles.toast} onPress={handlePress}>
                <View style={styles.iconContainer}>
                    <Ionicons name="notifications" size={24} color="#FFF" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.title} numberOfLines={1}>{notification.title}</Text>
                    <Text style={styles.message} numberOfLines={2}>{notification.message}</Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999, // Ensure it's on top of everything
        alignItems: 'center',
    },
    toast: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        width: '90%',
        padding: 15,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 10,
        alignItems: 'center',
        borderLeftWidth: 4,
        borderLeftColor: '#C62828',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#C62828',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    message: {
        fontSize: 13,
        color: '#666',
    }
});
