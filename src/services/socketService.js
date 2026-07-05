import io from 'socket.io-client';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hbds-backend-uiun.onrender.com/api';
const SOCKET_URL = API_URL.replace('/api', '');

class SocketService {
    socket = null;

    connect(userId) {
        if (this.socket) return;

        this.socket = io(SOCKET_URL);

        this.socket.on('connect', () => {
            console.log('Connected to socket server');
            this.socket.emit('join', userId);
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from socket server');
        });
    }

    onNewNotification(callback) {
        if (!this.socket) return;
        this.socket.on('new_notification', callback);
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}

export const socketService = new SocketService();
