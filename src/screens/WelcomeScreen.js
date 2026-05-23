import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WelcomeScreen({ navigation }) {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                const userRole = await AsyncStorage.getItem('userRole');

                if (token && userRole) {
                    // Auto-redirect ONLY if logged in
                    setTimeout(() => {
                        if (userRole === 'hospital') {
                            navigation.replace('HospitalProfile');
                        } else {
                            navigation.replace('UserProfile');
                        }
                    }, 1500);
                } else {
                    // Stay on WelcomeScreen if not logged in
                    setIsLoading(false);
                }
            } catch (error) {
                console.log('Error checking login status:', error);
                setIsLoading(false);
            }
        };

        checkLoginStatus();
    }, []);

    const handleGetStarted = () => {
        navigation.replace('RoleSelection');
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>HBDS</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.imageContainer}>
                    <Ionicons name="water" size={100} color="#FFFFFF" />
                </View>
                <Text style={styles.title}>Blood Donation App</Text>
                <Text style={styles.subtitle}>Saving Lives Together</Text>
                
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleGetStarted}
                >
                    <Text style={styles.buttonText}>Get Started</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#B71C1C', // Deep red matching screenshot
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        paddingHorizontal: 30,
    },
    imageContainer: {
        marginBottom: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoImage: {
        width: 200, // Adjust size as needed based on the asset
        height: 200,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 10,
        fontFamily: 'serif',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 18,
        color: '#FFEBEE',
        marginBottom: 60,
        fontStyle: 'italic',
        textAlign: 'center',
    },
    button: {
        backgroundColor: '#D7CCC8', // Beige/Pinkish button background
        paddingVertical: 15,
        paddingHorizontal: 60,
        borderRadius: 25,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    buttonText: {
        color: '#3E2723', // Dark text on button
        fontSize: 18,
        fontWeight: 'bold',
    },
});
