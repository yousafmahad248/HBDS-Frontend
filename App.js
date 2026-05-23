import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';

import WelcomeScreen from './src/screens/WelcomeScreen';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import LoginScreen from './src/screens/LoginScreen';
import DonorRegistrationScreen from './src/screens/DonorRegistrationScreen';
import HospitalRegistrationScreen from './src/screens/HospitalRegistrationScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import HospitalProfileScreen from './src/screens/HospitalProfileScreen';
import HospitalRequestPostScreen from './src/screens/HospitalRequestPostScreen';
import UserAvailableRequestsScreen from './src/screens/UserAvailableRequestsScreen';
import EditDonorProfileScreen from './src/screens/EditDonorProfileScreen';
import EditHospitalProfileScreen from './src/screens/EditHospitalProfileScreen';
import EditBloodRequestScreen from './src/screens/EditBloodRequestScreen';
import NotificationScreen from './src/screens/NotificationScreen';
import { socketService } from './src/services/socketService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// Disable native screens as a fallback for the casting error
enableScreens(false);

const Stack = createStackNavigator();

export default function App() {
  React.useEffect(() => {
    const setupGlobalSocket = async () => {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        socketService.connect(user.id || user._id);
        socketService.onNewNotification((newNotif) => {
          Alert.alert(newNotif.title, newNotif.message);
        });
      }
    };

    setupGlobalSocket();

    return () => {
      // socketService.disconnect();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
              headerShown: false,
              gestureEnabled: true
            }}
          >
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="DonorRegistration" component={DonorRegistrationScreen} />
            <Stack.Screen name="HospitalRegistration" component={HospitalRegistrationScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="UserProfile" component={UserProfileScreen} />
            <Stack.Screen name="HospitalProfile" component={HospitalProfileScreen} />
            <Stack.Screen name="HospitalRequestPost" component={HospitalRequestPostScreen} />
            <Stack.Screen name="AvailableRequests" component={UserAvailableRequestsScreen} />
            <Stack.Screen name="EditDonorProfile" component={EditDonorProfileScreen} />
            <Stack.Screen name="EditHospitalProfile" component={EditHospitalProfileScreen} />
            <Stack.Screen name="EditBloodRequest" component={EditBloodRequestScreen} />
            <Stack.Screen name="Notifications" component={NotificationScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
