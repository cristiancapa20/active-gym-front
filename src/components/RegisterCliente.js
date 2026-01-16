import React, { useState, useEffect } from 'react';
import { clienteService } from '../services/api';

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value
    });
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

        await onSuccess(updateData);
        setSuccess('Cliente actualizado exitosamente!');
        setTimeout(() => {
          setSuccess('');
        }, 2000);
      } else {
        // Modo creación: crear nuevo cliente
        const response = await clienteService.create({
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

  return (
    <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {isEdit ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
      </h3>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4">
          <div className="font-semibold mb-1">✓ {success}</div>
          <div className="text-sm text-green-700">El cliente y su QR se han creado correctamente.</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre y Apellido */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="Juan"
            />
          </div>

          <div>
            <label htmlFor="apellido" className="block text-sm font-medium text-gray-700 mb-1">
              Apellido *
            </label>
            <input
              type="text"
              id="apellido"
              name="apellido"
              value={formData.apellido}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="Pérez"
            />
          </div>
        </div>

        {/* Cédula y Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cedula" className="block text-sm font-medium text-gray-700 mb-1">
              Cédula
            </label>
            <input
              type="text"
              id="cedula"
              name="cedula"
              value={formData.cedula}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="12345678"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="cliente@example.com"
            />
          </div>
        </div>

        {/* Password y Peso */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña {formData.email && !isEdit && <span className="text-red-500">*</span>}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required={!!formData.email && !isEdit}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder={isEdit ? "Dejar vacío para no cambiar" : (formData.email ? "Requerido si hay email" : "Opcional")}
            />
            {formData.email && !isEdit && (
              <p className="text-xs text-gray-500 mt-1">Requerido si se proporciona email</p>
            )}
            {isEdit && (
              <p className="text-xs text-gray-500 mt-1">Dejar vacío para mantener la contraseña actual</p>
            )}
          </div>

          <div>
            <label htmlFor="peso" className="block text-sm font-medium text-gray-700 mb-1">
              Peso (kg)
            </label>
            <input
              type="number"
              id="peso"
              name="peso"
              value={formData.peso}
              onChange={handleChange}
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="70.5"
            />
          </div>
        </div>

        {/* Teléfono y Tipo de Pago */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label htmlFor="tipoPago" className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Pago
            </label>
            <select
              id="tipoPago"
              name="tipoPago"
              value={formData.tipoPago}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            >
              <option value="">Seleccionar...</option>
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="transferencia">Transferencia</option>
              <option value="otro">Otro</option>
            </select>
          </div>
        </div>

                {/* Tipo de Membresía y Precio - Solo en modo creación */}
                {!isEdit && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="tipoMembresia" className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de Membresía
                      </label>
                      <select
                        id="tipoMembresia"
                        name="tipoMembresia"
                        value={formData.tipoMembresia}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      >
                        <option value="mensual">Mensual</option>
                        <option value="trimestral">Trimestral</option>
                        <option value="semestral">Semestral</option>
                        <option value="anual">Anual</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="precioMembresia" className="block text-sm font-medium text-gray-700 mb-1">
                        Precio de Membresía
                      </label>
                      <input
                        type="number"
                        id="precioMembresia"
                        name="precioMembresia"
                        value={formData.precioMembresia}
                        onChange={handleChange}
                        step="0.01"
                        min="0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                        placeholder="0.00"
                      />
                      <p className="text-xs text-gray-500 mt-1">Se autocompleta según el tipo de membresía (editable)</p>
                    </div>
                  </div>
                )}

        {/* Fecha Inicio y Fecha Fin */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fechaInicio" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de Inicio
            </label>
            <input
              type="date"
              id="fechaInicio"
              name="fechaInicio"
              value={formData.fechaInicio}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Por defecto se usa la fecha de hoy</p>
          </div>

          <div>
            <label htmlFor="fechaFin" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de Fin
            </label>
            <input
              type="date"
              id="fechaFin"
              name="fechaFin"
              value={formData.fechaFin}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Se calcula automáticamente según fecha inicio y tipo (editable)</p>
          </div>
        </div>



        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (isEdit ? 'Actualizando...' : 'Registrando...') : (isEdit ? 'Actualizar Cliente' : 'Registrar Cliente')}
        </button>
      </form>
    </div>
  );
}

export default RegisterCliente;
