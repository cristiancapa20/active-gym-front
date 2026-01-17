import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { entrenadorService } from '../services/api';
import InputField from './ui/InputField';
import Button from './ui/Button';
import MessageAlert from './ui/MessageAlert';

function RegisterEntrenador({ onSuccess, entrenador, isEdit = false }) {
  const [formData, setFormData] = useState({
    nombre: entrenador?.nombre || '',
    apellido: entrenador?.apellido || '',
    cedula: entrenador?.cedula || '',
    email: entrenador?.email || '',
    password: '',
    telefono: entrenador?.telefono || '',
    especialidad: entrenador?.especialidad || ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Función para generar email automáticamente desde nombre y apellido
  const generarEmail = (nombre, apellido) => {
    if (!nombre && !apellido) return '';
    
    // Combinar nombre y apellido, convertir a minúsculas, eliminar espacios y caracteres especiales
    const nombreLimpio = (nombre || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    const apellidoLimpio = (apellido || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    
    if (!nombreLimpio && !apellidoLimpio) return '';
    
    return `${nombreLimpio}${apellidoLimpio}@activegym.com`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validación para cédula: solo números y máximo 10 dígitos
    if (name === 'cedula') {
      // Solo permitir números
      const soloNumeros = value.replace(/[^0-9]/g, '');
      // Limitar a 10 caracteres
      const cedulaLimitada = soloNumeros.slice(0, 10);
      
      const newFormData = {
        ...formData,
        [name]: cedulaLimitada
      };

      // Si se cambia la cédula, llenar automáticamente la contraseña (solo si no es edición)
      if (!isEdit) {
        newFormData.password = cedulaLimitada;
      }
      
      setFormData(newFormData);
      setError('');
      return;
    }
    
    const newFormData = {
      ...formData,
      [name]: value
    };

    // Si se cambia nombre o apellido, generar email automáticamente
    if (name === 'nombre' || name === 'apellido') {
      const nombre = name === 'nombre' ? value : formData.nombre;
      const apellido = name === 'apellido' ? value : formData.apellido;
      newFormData.email = generarEmail(nombre, apellido);
    }
    
    setFormData(newFormData);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit && entrenador) {
        // Modo edición: actualizar entrenador existente
        const updateData = {
          nombre: formData.nombre,
          apellido: formData.apellido,
          cedula: formData.cedula || null,
          email: formData.email || null,
          password: formData.password || null,
          telefono: formData.telefono || null,
          especialidad: formData.especialidad || null,
          activo: entrenador.activo !== undefined ? entrenador.activo : true
        };

        // Llamar onSuccess sin toast.promise (el toast se maneja en Dashboard)
        await onSuccess(updateData);
        
        setSuccess('Entrenador actualizado exitosamente!');
        setTimeout(() => {
          setSuccess('');
        }, 2000);
      } else {
        // Modo creación: crear nuevo entrenador
        const savePromise = entrenadorService.create({
          nombre: formData.nombre,
          apellido: formData.apellido,
          cedula: formData.cedula || null,
          email: formData.email || null,
          password: formData.password || null,
          telefono: formData.telefono || null,
          especialidad: formData.especialidad || null,
          activo: true
        });

        // Usar toast.promise para crear
        const response = await toast.promise(
          savePromise,
          {
            loading: 'Registrando entrenador...',
            success: <b>Entrenador registrado exitosamente!</b>,
            error: <b>Error al registrar entrenador.</b>,
          }
        );
        
        if (response.success) {
          setSuccess('Entrenador registrado exitosamente!');
          setError('');
          
          // Limpiar formulario
          setFormData({
            nombre: '',
            apellido: '',
            cedula: '',
            email: '',
            password: '',
            telefono: '',
            especialidad: ''
          });
          
          // Llamar callback después de 2 segundos para que se vea el mensaje
          setTimeout(() => {
            setSuccess('');
            if (onSuccess) onSuccess();
          }, 2000);
        } else {
          setError(response.message || 'Error al registrar entrenador');
          setSuccess('');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-4 md:p-6 mb-6">
      <h3 className="text-base md:text-lg font-semibold text-brand-dark mb-4">
        {isEdit ? 'Editar Entrenador' : 'Registrar Nuevo Entrenador'}
      </h3>
      
      <MessageAlert type="error" message={error} />
      <MessageAlert type="success" message={success} />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre y Apellido */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="nombre"
            name="nombre"
            label="Nombre"
            value={formData.nombre}
            onChange={handleChange}
            required
            placeholder="Juan"
          />

          <InputField
            id="apellido"
            name="apellido"
            label="Apellido"
            value={formData.apellido}
            onChange={handleChange}
            required
            placeholder="Pérez"
          />
        </div>

        {/* Cédula y Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="cedula"
            name="cedula"
            label="Cédula"
            value={formData.cedula}
            onChange={handleChange}
            placeholder="1234567890"
            maxLength={10}
            helperText="Máximo 10 números"
          />

          <InputField
            id="email"
            name="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="nombreapellido@activegym.com"
            helperText="Se genera automáticamente desde nombre y apellido"
          />
        </div>

        {/* Password y Teléfono */}
        <div className={`grid grid-cols-1 ${isEdit ? '' : 'md:grid-cols-2'} gap-4`}>
          {!isEdit && (
            <InputField
              id="password"
              name="password"
              label="Contraseña"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Se llena automáticamente con la cédula"
              helperText="Se llena automáticamente con la cédula"
            />
          )}

          <InputField
            id="telefono"
            name="telefono"
            label="Teléfono"
            type="tel"
            value={formData.telefono}
            onChange={handleChange}
            placeholder="+1234567890"
          />
        </div>

        {/* Especialidad */}
        <div className="grid grid-cols-1 gap-4">
          <InputField
            id="especialidad"
            name="especialidad"
            label="Especialidad"
            value={formData.especialidad}
            onChange={handleChange}
            placeholder="Ej: Fuerza, Cardio, Yoga, Crossfit, etc."
            helperText="Opcional: Especialidad del entrenador"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto"
        >
          {loading ? (isEdit ? 'Actualizando...' : 'Registrando...') : (isEdit ? 'Actualizar Entrenador' : 'Registrar Entrenador')}
        </Button>
      </form>
    </div>
  );
}

export default RegisterEntrenador;
