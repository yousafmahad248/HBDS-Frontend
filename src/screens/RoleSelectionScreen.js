import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RoleSelectionScreen({ navigation }) {

    const handleRoleSelect = (role) => {
        // Navigate to Login, passing the role parameter if needed in future
        navigation.navigate('Login', { role });
    };

    return (
        <View style={styles.container}>
            {/* Removed StatusBar */}

            {/* Logo/Icon Section */}
            <View style={styles.iconSection}>
                <Image 
                    source={require('../../assets/blood-donation.png')} 
                    style={styles.illustrationImage}
                    resizeMode="contain"
                />
            </View>

            {/* Text Section */}
            <Text style={styles.title}>Blood Donation</Text>
            <Text style={styles.subtitle}>"Be a Hero Donate Blood."</Text>

            {/* Buttons Section */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.roleButton, styles.donorButton]}
                    onPress={() => handleRoleSelect('donor')}
                >
                    <Text style={styles.roleButtonText}>I am Donor</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.roleButton, styles.hospitalButton]}
                    onPress={() => handleRoleSelect('hospital')}
                >
                    <Text style={styles.roleButtonText}>I am Hospital</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        paddingTop: 80, // Space from top
    },
    iconSection: {
        alignItems: 'center',
        marginBottom: 40,
        position: 'relative',
        height: 250,
        justifyContent: 'center', // Center vertically within section
    },
    illustrationImage: {
        width: 250,
        height: 250,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#212121',
        marginBottom: 10,
        fontFamily: 'serif',
    },
    subtitle: {
        fontSize: 16,
        color: '#757575',
        marginBottom: 60,
        textAlign: 'center',
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: 40,
        gap: 20, // Only works on newer react native, keeping manual margin too
    },
    roleButton: {
        width: '100%',
        paddingVertical: 15,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20, // Gap fallback
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
    },
    donorButton: {
        backgroundColor: '#D32F2F', // Deep red
    },
    hospitalButton: {
        backgroundColor: '#E57373', // Lighter red/pink
    },
    roleButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
