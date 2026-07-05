import AsyncStorage from '@react-native-async-storage/async-storage';

// Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Data
const MOCK_REQUESTS = [
    {
        id: '1',
        hospitalName: 'City General Hospital',
        location: 'Downtown, NY',
        bloodGroup: 'O+',
        units: 2,
        urgency: 'Critical',
        postedTime: '2 hrs ago',
        distance: '2.5 km',
        hospitalId: 'hosp1'
    },
    {
        id: '2',
        hospitalName: 'St. Mary\'s Clinic',
        location: 'Brooklyn, NY',
        bloodGroup: 'AB-',
        units: 1,
        urgency: 'High',
        postedTime: '5 hrs ago',
        distance: '5.2 km',
        hospitalId: 'hosp2'
    },
    {
        id: '3',
        hospitalName: 'Community Health Center',
        location: 'Queens, NY',
        bloodGroup: 'A+',
        units: 3,
        urgency: 'Normal',
        postedTime: '1 day ago',
        distance: '8.0 km',
        hospitalId: 'hosp1'
    },
    {
        id: '4',
        hospitalName: 'Memorial Hospital',
        location: 'Manhattan, NY',
        bloodGroup: 'O-',
        units: 1,
        urgency: 'Critical',
        postedTime: '10 min ago',
        distance: '1.2 km',
        hospitalId: 'hosp3'
    },
];

/**
 * Centralized API Configuration
 * The BASE_URL is read from the .env file using EXPO_PUBLIC_API_URL.
 * This allows for easy IP address updates without changing the code directly.
 */
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hbds-backend-uiun.onrender.com/api'; 


export const authService = {
    registerUser: async (userData) => {
        const response = await fetch(`${BASE_URL}/auth/register-user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data; // { token, user, msg }
    },
    registerHospital: async (hospitalData) => {
        const response = await fetch(`${BASE_URL}/auth/register-hospital`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(hospitalData)
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data; // { token, hospital, msg }
    },
    login: async (credentials) => {
        const response = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data; // { token, role, msg }
    },
    getMe: async (token) => {
        const response = await fetch(`${BASE_URL}/auth/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    },
    updateUserProfile: async (token, userData) => {
        const response = await fetch(`${BASE_URL}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    },
    forgotPassword: async (email, role) => {
        const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, role })
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    },
    verifyOTP: async (email, otp, role) => {
        const response = await fetch(`${BASE_URL}/auth/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, otp, role })
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    },
    resetPassword: async (email, otp, newPassword, role) => {
        const response = await fetch(`${BASE_URL}/auth/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, otp, newPassword, role })
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    },
    getDonorBloodReport: async (donorId, token) => {
        const response = await fetch(`${BASE_URL}/auth/donor/${donorId}/blood-report`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data; // { name, bloodReport }
    },
    savePushToken: async (token, authToken) => {
        const response = await fetch(`${BASE_URL}/auth/push-token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ token })
        });
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        return data;
    }
};

export const requestService = {
    createRequest: async (requestData, token) => {
        const response = await fetch(`${BASE_URL}/requests`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(requestData)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    getAllRequests: async (filters = {}, token) => {
        let url = `${BASE_URL}/requests`;
        if (filters.bloodGroup) {
            url += `?bloodGroup=${encodeURIComponent(filters.bloodGroup)}`;
        }
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    getMyRequests: async (token) => {
        const response = await fetch(`${BASE_URL}/requests/my-requests`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    acceptRequest: async (requestId, token) => {
        const response = await fetch(`${BASE_URL}/requests/${requestId}/accept`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    declineRequest: async (requestId, token) => {
        const response = await fetch(`${BASE_URL}/requests/${requestId}/decline`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    updateRequest: async (requestId, requestData, token) => {
        const response = await fetch(`${BASE_URL}/requests/${requestId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(requestData)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    deleteRequest: async (requestId, token) => {
        const response = await fetch(`${BASE_URL}/requests/${requestId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
};

export const notificationService = {
    getNotifications: async (token) => {
        const response = await fetch(`${BASE_URL}/notifications`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    markAsRead: async (notificationId, token) => {
        const response = await fetch(`${BASE_URL}/notifications/${notificationId}/read`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    },
    markAllAsRead: async (token) => {
        const response = await fetch(`${BASE_URL}/notifications/read-all`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    }
};

// Export a default empty object to avoid breaking imports that might use it as a base axios instance
export default {};
