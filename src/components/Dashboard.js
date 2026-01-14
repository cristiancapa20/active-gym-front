import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, clienteService, asistenciaService } from '../services/api';
import RegisterCliente from './RegisterCliente';
import QRScanner from './QRScanner';
import { QRCodeSVG } from 'qrcode.react';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [clienteData, setClienteData] = useState(null);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [viewingCliente, setViewingCliente] = useState(null);
  const [clienteAsistencias, setClienteAsistencias] = useState([]);
  const [loadingAsistencias, setLoadingAsistencias] = useState(false);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    setLoading(false);

    // Si es admin, cargar clientes
    if (currentUser.tipo === 'admin') {
      loadClientes();
    } else if (currentUser.tipo === 'cliente') {
      // Si es cliente, cargar sus datos completos
      loadClienteData(currentUser.id);
    }
  }, [navigate]);

  const loadClienteData = async (clienteId) => {
    try {
      const response = await clienteService.getById(clienteId);
      if (response.success) {
        setClienteData(response.data);
      }
    } catch (error) {
      console.error('Error al cargar datos del cliente:', error);
    }
  };

  const loadClientes = async () => {
    try {
      const response = await clienteService.getAll();
      if (response.success) {
        setClientes(response.data);
      }
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const handleClienteRegistered = () => {
    setShowRegisterForm(false);
    setSuccessMessage('Cliente registrado exitosamente con QR generado!');
    setTimeout(() => setSuccessMessage(''), 5000);
    loadClientes();
  };

  const handleEditCliente = (cliente) => {
    setEditingCliente(cliente);
    setShowRegisterForm(false);
  };

  const handleCancelEdit = () => {
    setEditingCliente(null);
  };

  const handleUpdateCliente = async (updatedData) => {
    try {
      const response = await clienteService.update(editingCliente.id, updatedData);
      if (response.success) {
        setSuccessMessage('Cliente actualizado exitosamente!');
        setErrorMessage('');
        setEditingCliente(null);
        setTimeout(() => setSuccessMessage(''), 5000);
        loadClientes();
      } else {
        setErrorMessage(response.message || 'Error al actualizar cliente');
        setSuccessMessage('');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
      setSuccessMessage('');
    }
  };

  const handleDeleteCliente = async (clienteId, clienteNombre) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar al cliente ${clienteNombre}? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      const response = await clienteService.delete(clienteId);
      if (response.success) {
        setSuccessMessage('Cliente eliminado exitosamente!');
        setErrorMessage('');
        setTimeout(() => setSuccessMessage(''), 5000);
        loadClientes();
      } else {
        setErrorMessage(response.message || 'Error al eliminar cliente');
        setSuccessMessage('');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
      setSuccessMessage('');
    }
  };

  const handleViewCliente = async (cliente) => {
    setViewingCliente(cliente);
    setLoadingAsistencias(true);
    setClienteAsistencias([]);
    
    try {
      // Cargar datos completos del cliente
      const clienteResponse = await clienteService.getById(cliente.id);
      if (clienteResponse.success) {
        setViewingCliente(clienteResponse.data);
      }
      
      // Cargar asistencias del cliente
      const asistenciasResponse = await asistenciaService.getByCliente(cliente.id);
      if (asistenciasResponse.success) {
        setClienteAsistencias(asistenciasResponse.data || []);
      }
    } catch (error) {
      console.error('Error al cargar detalles del cliente:', error);
      setErrorMessage('Error al cargar los detalles del cliente');
    } finally {
      setLoadingAsistencias(false);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Bienvenido, {user.nombre} {user.apellido || ''}
              </h1>
              <p className="text-sm text-gray-600">
                {user.tipo === 'admin' ? '👨‍💼 Administrador' : '👤 Cliente'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className=" mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mensajes */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Panel de Admin */}
        {user.tipo === 'admin' && (
          <div className="space-y-6">
            {/* Botón de Escanear QR */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">Registro de Asistencia</h2>
                <button
                  onClick={() => setShowQRScanner(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <span>📷</span>
                  <span>Escanear QR</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Gestión de Clientes</h2>
                <button
                  onClick={() => setShowRegisterForm(!showRegisterForm)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {showRegisterForm ? 'Cancelar' : '+ Registrar Cliente'}
                </button>
              </div>

              {showRegisterForm && !editingCliente && (
                <RegisterCliente onSuccess={handleClienteRegistered} />
              )}

              {editingCliente && (
                <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Editar Cliente</h3>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                  <RegisterCliente 
                    cliente={editingCliente} 
                    onSuccess={handleUpdateCliente}
                    isEdit={true}
                  />
                </div>
              )}

              <div className="mt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-700">
                    Lista de Clientes ({clientes.length})
                  </h3>
                </div>
                {clientes.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No hay clientes registrados</p>
                    <p className="text-gray-400 text-sm mt-2">Haz clic en "Registrar Cliente" para comenzar</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nombre
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Cédula
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Teléfono
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Peso
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Membresía
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fecha Inicio
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fecha Fin
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipo Pago
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Estado
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {clientes.map((cliente) => {
                          const qrActivo = cliente.qrs && cliente.qrs.length > 0 ? cliente.qrs[0] : null;
                          const membresiaActiva = cliente.membresias && cliente.membresias.length > 0 ? cliente.membresias[0] : null;
                          
                          return (
                            <tr key={cliente.id} className="hover:bg-gray-50">
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {cliente.nombre} {cliente.apellido}
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {cliente.cedula || '-'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {cliente.email || '-'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {cliente.telefono || '-'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {cliente.peso ? `${cliente.peso} kg` : '-'}
                              </td>
                              
                              <td className="px-4 py-4 whitespace-nowrap text-sm">
                                {membresiaActiva ? (
                                  <div className="flex flex-col">
                                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full mb-1">
                                      {membresiaActiva.tipo}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      ${membresiaActiva.precio}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(cliente.fechaInicio)}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(cliente.fechaFin)}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm">
                                {cliente.tipoPago ? (
                                  <span className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                                    {cliente.tipoPago}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  cliente.activo
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {cliente.activo ? 'Activo' : 'Inactivo'}
                                </span>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleViewCliente(cliente)}
                                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-xs"
                                  >
                                    Ver
                                  </button>
                                  <button
                                    onClick={() => handleEditCliente(cliente)}
                                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-xs"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCliente(cliente.id, `${cliente.nombre} ${cliente.apellido}`)}
                                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-xs"
                                  >
                                    Eliminar
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Panel de Cliente */}
        {user.tipo === 'cliente' && (
          <div className="space-y-6">

<div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Mi QR de Acceso</h2>
              {clienteData && clienteData.qrs && clienteData.qrs.length > 0 ? (
                <div className="space-y-4">
                  {clienteData.qrs.map((qr) => (
                    <div key={qr.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 w-full max-w-md">
                          <div className="text-center">
                            <div className="mb-4">
                              <span className="text-xs text-gray-600 uppercase tracking-wider">Código QR</span>
                            </div>
                            <div className="bg-white rounded-lg p-4 mb-3 flex justify-center">
                              <QRCodeSVG value={qr.codigo} size={200} />
                            </div>
                            <div className="mb-2">
                              <p className="text-sm font-mono text-gray-700">{qr.codigo}</p>
                            </div>
                            <div className="flex items-center justify-center space-x-4 text-sm">
                              <span className={`px-3 py-1 rounded-full font-semibold ${
                                qr.activo
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {qr.activo ? '✓ Activo' : '✗ Inactivo'}
                              </span>
                              {qr.fechaExpiracion && (
                                <span className="text-gray-600">
                                  Expira: {formatDate(qr.fechaExpiracion)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-center text-sm text-gray-600">
                          <p>Muestra este código al ingresar al gimnasio</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-2">No tienes un código QR asignado</p>
                  <p className="text-sm text-gray-400">Contacta al administrador para obtener tu código QR</p>
                </div>
              )}
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Mi Información</h2>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium text-gray-600">Nombre:</span>
                  <span className="text-gray-800">{user.nombre} {user.apellido}</span>
                </div>
                {user.email && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="font-medium text-gray-600">Email:</span>
                    <span className="text-gray-800">{user.email}</span>
                  </div>
                )}
                {user.cedula && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="font-medium text-gray-600">Cédula:</span>
                    <span className="text-gray-800">{user.cedula}</span>
                  </div>
                )}
                {clienteData && clienteData.peso && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="font-medium text-gray-600">Peso:</span>
                    <span className="text-gray-800">{clienteData.peso} kg</span>
                  </div>
                )}
                {clienteData && clienteData.telefono && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="font-medium text-gray-600">Teléfono:</span>
                    <span className="text-gray-800">{clienteData.telefono}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Mis Membresías</h2>
              {clienteData && clienteData.membresias && clienteData.membresias.length > 0 ? (
                <div className="space-y-4">
                  {clienteData.membresias.map((membresia) => (
                    <div key={membresia.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="px-3 py-1 text-sm font-semibold bg-blue-100 text-blue-800 rounded-full">
                            {membresia.tipo}
                          </span>
                        </div>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          membresia.activa
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {membresia.activa ? 'Activa' : 'Inactiva'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                        <div>
                          <span className="text-gray-600">Precio:</span>
                          <span className="ml-2 font-semibold text-gray-800">${membresia.precio}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Inicio:</span>
                          <span className="ml-2 text-gray-800">{formatDate(membresia.fechaInicio)}</span>
                        </div>
                        {membresia.fechaFin && (
                          <div>
                            <span className="text-gray-600">Fin:</span>
                            <span className="ml-2 text-gray-800">{formatDate(membresia.fechaFin)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No tienes membresías registradas</p>
              )}
            </div>

            
          </div>
        )}

        {/* Escáner de QR */}
        {showQRScanner && (
          <QRScanner
            onScanSuccess={(cliente, asistencia) => {
              setSuccessMessage(`Asistencia registrada: ${cliente.nombre} ${cliente.apellido}`);
              setTimeout(() => setSuccessMessage(''), 5000);
            }}
            onClose={() => setShowQRScanner(false)}
          />
        )}

        {/* Modal de Detalles del Cliente */}
        {viewingCliente && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Detalles del Cliente: {viewingCliente.nombre} {viewingCliente.apellido}
                </h2>
                <button
                  onClick={() => {
                    setViewingCliente(null);
                    setClienteAsistencias([]);
                  }}
                  className="text-gray-500 hover:text-gray-700 text-3xl leading-none"
                >
                  ×
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Información Personal */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Información Personal</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Nombre:</span>
                      <p className="text-gray-800">{viewingCliente.nombre} {viewingCliente.apellido}</p>
                    </div>
                    {viewingCliente.cedula && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Cédula:</span>
                        <p className="text-gray-800">{viewingCliente.cedula}</p>
                      </div>
                    )}
                    {viewingCliente.email && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Email:</span>
                        <p className="text-gray-800">{viewingCliente.email}</p>
                      </div>
                    )}
                    {viewingCliente.telefono && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Teléfono:</span>
                        <p className="text-gray-800">{viewingCliente.telefono}</p>
                      </div>
                    )}
                    {viewingCliente.peso && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Peso:</span>
                        <p className="text-gray-800">{viewingCliente.peso} kg</p>
                      </div>
                    )}
                    {viewingCliente.tipoPago && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Tipo de Pago:</span>
                        <p className="text-gray-800">
                          <span className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                            {viewingCliente.tipoPago}
                          </span>
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm font-medium text-gray-600">Estado:</span>
                      <p className="text-gray-800">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          viewingCliente.activo
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {viewingCliente.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </p>
                    </div>
                    {viewingCliente.fechaInicio && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Fecha Inicio:</span>
                        <p className="text-gray-800">{formatDate(viewingCliente.fechaInicio)}</p>
                      </div>
                    )}
                    {viewingCliente.fechaFin && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Fecha Fin:</span>
                        <p className="text-gray-800">{formatDate(viewingCliente.fechaFin)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Membresías */}
                {viewingCliente.membresias && viewingCliente.membresias.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Membresías</h3>
                    <div className="space-y-3">
                      {viewingCliente.membresias.map((membresia) => (
                        <div key={membresia.id} className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center space-x-3">
                              <span className="px-3 py-1 text-sm font-semibold bg-blue-100 text-blue-800 rounded-full">
                                {membresia.tipo}
                              </span>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                membresia.activa
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {membresia.activa ? 'Activa' : 'Inactiva'}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-gray-800">${membresia.precio}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                            <div>
                              <span className="text-gray-600">Inicio:</span>
                              <span className="ml-2 text-gray-800">{formatDate(membresia.fechaInicio)}</span>
                            </div>
                            {membresia.fechaFin && (
                              <div>
                                <span className="text-gray-600">Fin:</span>
                                <span className="ml-2 text-gray-800">{formatDate(membresia.fechaFin)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Códigos QR */}
                {viewingCliente.qrs && viewingCliente.qrs.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Códigos QR</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {viewingCliente.qrs.map((qr) => (
                        <div key={qr.id} className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex flex-col items-center">
                            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-3 mb-2">
                              <QRCodeSVG value={qr.codigo} size={120} />
                            </div>
                            <p className="text-xs font-mono font-bold text-gray-700 mb-2">{qr.codigo}</p>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                qr.activo
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {qr.activo ? 'Activo' : 'Inactivo'}
                              </span>
                              {qr.fechaExpiracion && (
                                <span className="text-xs text-gray-600">
                                  Expira: {formatDate(qr.fechaExpiracion)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Registros de Asistencia */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Registros de Asistencia ({clienteAsistencias.length})
                  </h3>
                  {loadingAsistencias ? (
                    <p className="text-gray-500 text-center py-4">Cargando asistencias...</p>
                  ) : clienteAsistencias.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No hay registros de asistencia</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Fecha Entrada
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Estado
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {clienteAsistencias.map((asistencia) => (
                            <tr key={asistencia.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800">
                                {formatDateTime(asistencia.fechaEntrada)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                {asistencia.fechaSalida ? (
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                                    Completada
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                    En el gimnasio
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
                <button
                  onClick={() => {
                    setViewingCliente(null);
                    setClienteAsistencias([]);
                  }}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
