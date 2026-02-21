import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import InputField from './ui/InputField';
import Button from './ui/Button';
import MessageAlert from './ui/MessageAlert';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(formData.email, formData.password);
      
      if (response.success) {
        const user = response.data.user;
        // Si es super_admin, redirigir a su dashboard especial
        if (user.rol === 'super_admin') {
          navigate('/superadmin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(response.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      console.error('Error en login:', err);
      if (err.response) {
        setError(err.response.data?.message || `Error del servidor: ${err.response.status}`);
      } else if (err.request) {
        setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo correctamente.');
      } else {
        setError('Error al configurar la petición: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(to bottom right, #622872, #caa5cb, #e8ddea)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-dark mb-2">🏋️ Active Gym</h1>
          <p className="text-brand-medium">Inicia sesión en tu cuenta</p>
        </div>

        <MessageAlert type="error" message={error} />

        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            id="email"
            name="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="usuario@example.com"
            className="px-4 py-3 transition-all"
          />

          <InputField
            id="password"
            name="password"
            label="Contraseña"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="••••••••"
            className="px-4 py-3 transition-all"
          />

          <Button
            type="submit"
            disabled={loading}
            variant="gradient"
            fullWidth
            className="py-3 transform hover:scale-[1.02] disabled:transform-none"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Login;
