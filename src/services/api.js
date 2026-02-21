import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

console.log('🔗 API URL configurada:', API_URL);

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('⏱️ Timeout: El servidor no respondió a tiempo');
    } else if (error.request) {
      console.error('❌ Error de conexión:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        message: error.message
      });
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  // Login unificado (Admin y Cliente - ambos usan email y password)
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  // Registro de Admin (solo para crear otros admins)
  adminRegister: async (nombre, email, password, rol) => {
    const response = await api.post('/auth/admin/register', {
      nombre,
      email,
      password,
      rol
    });
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

// Servicios de Cliente (para que el admin los registre)
export const clienteService = {
  create: async (clienteData) => {
    const response = await api.post('/cliente', clienteData);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/cliente');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/cliente/${id}`);
    return response.data;
  },

  update: async (id, clienteData) => {
    const response = await api.put(`/cliente/${id}`, clienteData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/cliente/${id}`);
    return response.data;
  }
};

// Servicios de QR
export const qrService = {
  validar: async (codigo) => {
    const response = await api.post('/qr/validar', { codigo });
    return response.data;
  },

  getByCodigo: async (codigo) => {
    const response = await api.get(`/qr/codigo/${codigo}`);
    return response.data;
  }
};

// Servicios de Asistencia
export const asistenciaService = {
  create: async (asistenciaData) => {
    const response = await api.post('/asistencia', asistenciaData);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/asistencia');
    return response.data;
  },

  getByCliente: async (clienteId) => {
    const response = await api.get(`/asistencia/cliente/${clienteId}`);
    return response.data;
  }
};

// Servicios de Notificaciones
export const notificacionService = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/notificacion${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  getNoLeidas: async () => {
    const response = await api.get('/notificacion/no-leidas');
    return response.data;
  },

  marcarComoLeida: async (id) => {
    const response = await api.put(`/notificacion/${id}/leer`);
    return response.data;
  },

  marcarTodasComoLeidas: async () => {
    const response = await api.put('/notificacion/marcar-todas-leidas');
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/notificacion/${id}`);
    return response.data;
  }
};

// Servicios de Entrenador
export const entrenadorService = {
  create: async (entrenadorData) => {
    const response = await api.post('/entrenador', entrenadorData);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/entrenador');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/entrenador/${id}`);
    return response.data;
  },

  update: async (id, entrenadorData) => {
    const response = await api.put(`/entrenador/${id}`, entrenadorData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/entrenador/${id}`);
    return response.data;
  }
};

// Servicios de Plan de Membresía
export const planMembresiaService = {
  create: async (planData) => {
    const response = await api.post('/plan-membresia', planData);
    return response.data;
  },

  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/plan-membresia${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/plan-membresia/${id}`);
    return response.data;
  },

  update: async (id, planData) => {
    const response = await api.put(`/plan-membresia/${id}`, planData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/plan-membresia/${id}`);
    return response.data;
  }
};

// Servicios de Membresía
export const membresiaService = {
  create: async (membresiaData) => {
    const response = await api.post('/membresia', membresiaData);
    return response.data;
  },

  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/membresia${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/membresia/${id}`);
    return response.data;
  },

  update: async (id, membresiaData) => {
    const response = await api.put(`/membresia/${id}`, membresiaData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/membresia/${id}`);
    return response.data;
  },

  renovar: async (membresiaData) => {
    const response = await api.post('/membresia/renovar', membresiaData);
    return response.data;
  },

  getByCliente: async (clienteId) => {
    const response = await api.get(`/membresia?clienteId=${clienteId}`);
    return response.data;
  }
};

// Servicios de Gym
export const gymService = {
  create: async (gymData) => {
    const user = authService.getCurrentUser();
    const response = await api.post('/gym', {
      ...gymData,
      user
    }, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  getAll: async () => {
    const user = authService.getCurrentUser();
    const response = await api.get('/gym', {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  getById: async (id) => {
    const user = authService.getCurrentUser();
    const response = await api.get(`/gym/${id}`, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  update: async (id, gymData) => {
    const user = authService.getCurrentUser();
    const response = await api.put(`/gym/${id}`, {
      ...gymData,
      user
    }, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  delete: async (id) => {
    const user = authService.getCurrentUser();
    const response = await api.delete(`/gym/${id}`, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  }
};

// Servicios de Configuración
export const configuracionService = {
  getAll: async (gymId) => {
    const user = authService.getCurrentUser();
    const response = await api.get(`/configuracion?gymId=${gymId}`, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  getByClave: async (gymId, clave) => {
    const response = await api.get(`/configuracion/${gymId}/${clave}`);
    return response.data;
  },

  update: async (gymId, clave, valor, descripcion) => {
    const user = authService.getCurrentUser();
    const response = await api.put(`/configuracion/${gymId}/${clave}`, {
      valor,
      descripcion,
      user
    }, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  },

  bulkUpdate: async (gymId, configuraciones) => {
    const user = authService.getCurrentUser();
    const response = await api.post(`/configuracion/${gymId}/bulk-update`, {
      configuraciones,
      user
    }, {
      headers: {
        'X-User': JSON.stringify(user)
      }
    });
    return response.data;
  }
};

export default api;
