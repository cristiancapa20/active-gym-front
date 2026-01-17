import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { clienteService } from '../services/api';
import InputField from './ui/InputField';
import SelectField from './ui/SelectField';
import Button from './ui/Button';
import MessageAlert from './ui/MessageAlert';

function RegisterCliente({ onSuccess, cliente, isEdit = false }) {
  // Formatear fecha para input type="date"
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    nombre: cliente?.nombre || '',
    apellido: cliente?.apellido || '',
    cedula: cliente?.cedula || '',
    email: cliente?.email || '',
    password: '',
    peso: cliente?.peso || '',
    telefono: cliente?.telefono || '',
    fechaInicio: formatDateForInput(cliente?.fechaInicio),
    fechaFin: formatDateForInput(cliente?.fechaFin),
    tipoPago: cliente?.tipoPago || '',
    tipoMembresia: cliente?.membresias?.[0]?.tipo || 'mensual',
    precioMembresia: cliente?.membresias?.[0]?.precio || ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Función para obtener el precio según el tipo de membresía
  const getPrecioPorTipo = (tipo) => {
    const precios = {
      mensual: 20,
      trimestral: 60,
      semestral: 120,
      anual: 240
    };
    return precios[tipo] || 0;
  };

  // Función para calcular la fecha de fin según el tipo de membresía
  const calcularFechaFin = (fechaInicio, tipoMembresia) => {
    if (!fechaInicio) return '';
    
    const fecha = new Date(fechaInicio);
    const fechaFin = new Date(fecha);
    
    switch (tipoMembresia) {
      case 'mensual':
        fechaFin.setMonth(fechaFin.getMonth() + 1);
        break;
      case 'trimestral':
        fechaFin.setMonth(fechaFin.getMonth() + 3);
        break;
      case 'semestral':
        fechaFin.setMonth(fechaFin.getMonth() + 6);
        break;
      case 'anual':
        fechaFin.setFullYear(fechaFin.getFullYear() + 1);
        break;
      default:
        return '';
    }
    
    // Formatear fecha como YYYY-MM-DD para el input type="date"
    const year = fechaFin.getFullYear();
    const month = String(fechaFin.getMonth() + 1).padStart(2, '0');
    const day = String(fechaFin.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Función para obtener la fecha de hoy en formato YYYY-MM-DD
  const getFechaHoy = () => {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Efecto para actualizar precio y fechas cuando cambia el tipo de membresía
  useEffect(() => {
    if (formData.tipoMembresia) {
      // Actualizar precio automáticamente
      const nuevoPrecio = getPrecioPorTipo(formData.tipoMembresia);
      setFormData(prev => ({
        ...prev,
        precioMembresia: nuevoPrecio.toString()
      }));

      // Si no hay fecha de inicio, establecerla como hoy
      setFormData(prev => {
        if (!prev.fechaInicio) {
          const fechaHoy = getFechaHoy();
          const fechaFinCalculada = calcularFechaFin(fechaHoy, formData.tipoMembresia);
          return {
            ...prev,
            fechaInicio: fechaHoy,
            fechaFin: fechaFinCalculada
          };
        } else {
          // Si ya hay fecha de inicio, recalcular fecha fin automáticamente
          const fechaFinCalculada = calcularFechaFin(prev.fechaInicio, formData.tipoMembresia);
          return {
            ...prev,
            fechaFin: fechaFinCalculada
          };
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.tipoMembresia]);

  // Efecto para recalcular fecha fin cuando cambia fecha inicio (solo si hay tipo de membresía)
  useEffect(() => {
    if (formData.fechaInicio && formData.tipoMembresia) {
      const fechaFinCalculada = calcularFechaFin(formData.fechaInicio, formData.tipoMembresia);
      setFormData(prev => ({
        ...prev,
        fechaFin: fechaFinCalculada
      }));
    }
  }, [formData.fechaInicio, formData.tipoMembresia]);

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
      if (isEdit && cliente) {
        // Modo edición: actualizar cliente existente
        const updateData = {
          nombre: formData.nombre,
          apellido: formData.apellido,
          cedula: formData.cedula || null,
          email: formData.email || null,
          password: formData.password || null,
          peso: formData.peso ? parseFloat(formData.peso) : null,
          telefono: formData.telefono || null,
          fechaInicio: formData.fechaInicio || null,
          fechaFin: formData.fechaFin || null,
          tipoPago: formData.tipoPago || null,
          activo: cliente.activo !== undefined ? cliente.activo : true
        };

        // Llamar onSuccess sin toast.promise (el toast se maneja en Dashboard)
        await onSuccess(updateData);
        
        setSuccess('Cliente actualizado exitosamente!');
        setTimeout(() => {
          setSuccess('');
        }, 2000);
      } else {
        // Modo creación: crear nuevo cliente
        const savePromise = clienteService.create({
          nombre: formData.nombre,
          apellido: formData.apellido,
          cedula: formData.cedula || null,
          email: formData.email || null,
          password: formData.password || null,
          peso: formData.peso ? parseFloat(formData.peso) : null,
          telefono: formData.telefono || null,
          fechaInicio: formData.fechaInicio || null,
          fechaFin: formData.fechaFin || null,
          tipoPago: formData.tipoPago || null,
          tipoMembresia: formData.tipoMembresia || 'mensual',
          precioMembresia: formData.precioMembresia ? parseFloat(formData.precioMembresia) : null,
          activo: true
        });

        // Usar toast.promise para crear
        const response = await toast.promise(
          savePromise,
          {
            loading: 'Registrando cliente...',
            success: <b>Cliente registrado exitosamente!</b>,
            error: <b>Error al registrar cliente.</b>,
          }
        );
        
        if (response.success) {
          // Mostrar mensaje de éxito con información del QR
          const qrCode = response.data?.qr?.codigo || 'N/A';
          setSuccess(`Cliente registrado exitosamente! QR generado: ${qrCode}`);
          setError('');
          
          // Limpiar formulario
          setFormData({
            nombre: '',
            apellido: '',
            cedula: '',
            email: '',
            password: '',
            peso: '',
            telefono: '',
            fechaInicio: '',
            fechaFin: '',
            tipoPago: '',
            tipoMembresia: 'mensual',
            precioMembresia: ''
          });
          
          // Llamar callback después de 2 segundos para que se vea el mensaje
          setTimeout(() => {
            setSuccess('');
            if (onSuccess) onSuccess();
          }, 2000);
        } else {
          setError(response.message || 'Error al registrar cliente');
          setSuccess('');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const tipoPagoOptions = [
    { value: '', label: 'Seleccionar...' },
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'tarjeta', label: 'Tarjeta' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'otro', label: 'Otro' }
  ];

  const tipoMembresiaOptions = [
    { value: 'mensual', label: 'Mensual' },
    { value: 'trimestral', label: 'Trimestral' },
    { value: 'semestral', label: 'Semestral' },
    { value: 'anual', label: 'Anual' }
  ];

  return (
    <div className="bg-white rounded-lg p-4 md:p-6 mb-6">
      <h3 className="text-base md:text-lg font-semibold text-brand-dark mb-4">
        {isEdit ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
      </h3>
      
      <MessageAlert type="error" message={error} />
      <MessageAlert type="success" message={success} />

      {success && (
        <div className="text-sm text-brand-dark mb-4">
          El cliente y su QR se han creado correctamente.
        </div>
      )}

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
            placeholder="nombreapellido@activegym.com"
            helperText="Se genera automáticamente desde nombre y apellido"
          />
        </div>

        {/* Password y Peso */}
        <div className={`grid grid-cols-1 ${isEdit ? '' : 'md:grid-cols-2'} gap-4`}>
          {!isEdit && (
            <InputField
              id="password"
              name="password"
              label="Contraseña"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required={!!formData.email}
              placeholder={formData.email ? "Requerido si hay email" : "Opcional"}
              helperText={
                formData.email
                  ? "Requerido si se proporciona email"
                  : null
              }
            />
          )}

          <InputField
            id="peso"
            name="peso"
            label="Peso (kg)"
            type="number"
            value={formData.peso}
            onChange={handleChange}
            step="0.01"
            min="0"
            placeholder="70.5"
          />
        </div>

        {/* Teléfono y Tipo de Pago */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="telefono"
            name="telefono"
            label="Teléfono"
            type="tel"
            value={formData.telefono}
            onChange={handleChange}
            placeholder="+1234567890"
          />

          <SelectField
            id="tipoPago"
            name="tipoPago"
            label="Tipo de Pago"
            value={formData.tipoPago}
            onChange={handleChange}
            options={tipoPagoOptions}
          />
        </div>

        {/* Tipo de Membresía y Precio - Solo en modo creación */}
        {!isEdit && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectField
              id="tipoMembresia"
              name="tipoMembresia"
              label="Tipo de Membresía"
              value={formData.tipoMembresia}
              onChange={handleChange}
              options={tipoMembresiaOptions}
            />

            <InputField
              id="precioMembresia"
              name="precioMembresia"
              label="Precio de Membresía"
              type="number"
              value={formData.precioMembresia}
              onChange={handleChange}
              step="0.01"
              min="0"
              placeholder="0.00"
              helperText="Se autocompleta según el tipo de membresía (editable)"
            />
          </div>
        )}

        {/* Fecha Inicio y Fecha Fin */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="fechaInicio"
            name="fechaInicio"
            label="Fecha de Inicio"
            type="date"
            value={formData.fechaInicio}
            onChange={handleChange}
            helperText="Por defecto se usa la fecha de hoy"
          />

          <InputField
            id="fechaFin"
            name="fechaFin"
            label="Fecha de Fin"
            type="date"
            value={formData.fechaFin}
            onChange={handleChange}
            helperText="Se calcula automáticamente según fecha inicio y tipo (editable)"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto"
        >
          {loading ? (isEdit ? 'Actualizando...' : 'Registrando...') : (isEdit ? 'Actualizar Cliente' : 'Registrar Cliente')}
        </Button>
      </form>
    </div>
  );
}

export default RegisterCliente;
