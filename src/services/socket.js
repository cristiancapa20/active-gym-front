import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3000';

let socket = null;

/**
 * Inicializar conexión Socket.io
 */
export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('🔌 Conectado al servidor Socket.io');
    });

    socket.on('disconnect', () => {
      console.log('🔌 Desconectado del servidor Socket.io');
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Error de conexión Socket.io:', error);
    });
  }

  return socket;
};

/**
 * Obtener instancia del socket
 */
export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

/**
 * Desconectar socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('🔌 Socket desconectado');
  }
};

/**
 * Escuchar evento de nueva notificación
 */
export const onNuevaNotificacion = (callback) => {
  const socketInstance = getSocket();
  socketInstance.on('nueva_notificacion', callback);
  
  // Retornar función para limpiar el listener
  return () => {
    socketInstance.off('nueva_notificacion', callback);
  };
};

const socketService = {
  initSocket,
  getSocket,
  disconnectSocket,
  onNuevaNotificacion
};

export default socketService;
