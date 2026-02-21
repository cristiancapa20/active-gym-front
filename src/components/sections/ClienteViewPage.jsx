import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sileo } from 'sileo';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import InputField from '../ui/InputField';
import SelectField from '../ui/SelectField';
import Sidebar from '../ui/Sidebar';
import { QRCodeSVG } from 'qrcode.react';
import { authService, clienteService, membresiaService, planMembresiaService, asistenciaService } from '../../services/api';
import RegisterCliente from '../RegisterCliente';

function ClienteViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Funciones de formato
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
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
  const [cliente, setCliente] = useState(null);
  const [membresias, setMembresias] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [asistencias, setAsistencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRenovarModal, setShowRenovarModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);
  const [renovarFormData, setRenovarFormData] = useState({
    planId: '',
    tipo: 'mensual',
    fechaInicio: '',
    fechaFin: '',
    tipoPago: '',
    precio: ''
  });

  // Cargar usuario actual
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
  }, [navigate]);

  // Cargar datos del cliente
  useEffect(() => {
    if (user) {
      loadClienteData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  const loadClienteData = async () => {
    try {
      setLoading(true);
      
      // Cargar cliente
      const clienteRes = await clienteService.getById(id);
      if (clienteRes.success) {
        setCliente(clienteRes.data);
      }

      // Cargar membresías del cliente
      const membresiasRes = await membresiaService.getByCliente(id);
      if (membresiasRes.success) {
        setMembresias(membresiasRes.data);
      }

      // Cargar planes disponibles
      const planesRes = await planMembresiaService.getAll({ activo: 'true' });
      if (planesRes.success) {
        setPlanes(planesRes.data);
        // Establecer plan por defecto
        if (planesRes.data.length > 0 && !renovarFormData.planId) {
          const planMensual = planesRes.data.find(p => p.tipo === 'mensual') || planesRes.data[0];
          setRenovarFormData(prev => ({
            ...prev,
            planId: planMensual.id,
            tipo: planMensual.tipo,
            precio: planMensual.precio.toString()
          }));
        }
      }

      // Cargar asistencias
      const asistenciasRes = await asistenciaService.getByCliente(id);
      if (asistenciasRes.success) {
        setAsistencias(asistenciasRes.data);
      }
    } catch (error) {
      sileo.error({ title: 'Error al cargar datos del cliente' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Obtener fecha de hoy
  const getFechaHoy = () => {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Calcular fecha fin basada en plan
  const calcularFechaFin = (fechaInicio, plan) => {
    if (!fechaInicio || !plan) return '';
    const fecha = new Date(fechaInicio);
    const fechaFin = new Date(fecha);
    fechaFin.setDate(fechaFin.getDate() + plan.duracionDias);
    
    const year = fechaFin.getFullYear();
    const month = String(fechaFin.getMonth() + 1).padStart(2, '0');
    const day = String(fechaFin.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Manejar cambio en formulario de renovar
  const handleRenovarChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'planId') {
      const plan = planes.find(p => p.id === value);
      if (plan) {
        const fechaInicio = renovarFormData.fechaInicio || getFechaHoy();
        const fechaFin = calcularFechaFin(fechaInicio, plan);
        setRenovarFormData({
          ...renovarFormData,
          planId: value,
          tipo: plan.tipo,
          precio: plan.precio.toString(),
          fechaFin
        });
      }
    } else if (name === 'fechaInicio') {
      const plan = planes.find(p => p.id === renovarFormData.planId);
      const fechaFin = plan ? calcularFechaFin(value, plan) : '';
      setRenovarFormData({
        ...renovarFormData,
        [name]: value,
        fechaFin
      });
    } else {
      setRenovarFormData({
        ...renovarFormData,
        [name]: value
      });
    }
  };

  // Abrir modal de renovar
  const handleOpenRenovar = () => {
    const fechaHoy = getFechaHoy();
    const plan = planes.find(p => p.id === renovarFormData.planId) || planes[0];
    const fechaFin = plan ? calcularFechaFin(fechaHoy, plan) : '';
    
    setRenovarFormData({
      planId: plan?.id || '',
      tipo: plan?.tipo || 'mensual',
      fechaInicio: fechaHoy,
      fechaFin,
      tipoPago: '',
      precio: plan?.precio?.toString() || ''
    });
    setShowRenovarModal(true);
  };

  // Renovar membresía
  const handleRenovar = async (e) => {
    e.preventDefault();
    
    try {
      const response = await sileo.promise(
        membresiaService.renovar({
          clienteId: id,
          planId: renovarFormData.planId || null,
          tipo: renovarFormData.tipo,
          fechaInicio: renovarFormData.fechaInicio,
          fechaFin: renovarFormData.fechaFin,
          tipoPago: renovarFormData.tipoPago || null,
          precio: parseFloat(renovarFormData.precio)
        }),
        {
          loading: 'Renovando membresía...',
          success: 'Membresía renovada exitosamente',
          error: 'Error al renovar membresía'
        }
      );

      if (response.success) {
        setShowRenovarModal(false);
        loadClienteData(); // Recargar datos
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Actualizar cliente
  const handleUpdateCliente = async (updateData) => {
    try {
      const response = await sileo.promise(
        clienteService.update(id, updateData),
        {
          loading: 'Actualizando cliente...',
          success: 'Cliente actualizado exitosamente',
          error: 'Error al actualizar cliente'
        }
      );

      if (response.success) {
        setShowEditModal(false);
        loadClienteData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Obtener membresía activa
  const membresiaActiva = membresias.find(m => m.estado === 'activa' && new Date(m.fechaFin) >= new Date());

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  if (!user) {
    return null; // Esperando cargar usuario
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex">
        {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
          <Sidebar 
            activeSection="clientes" 
            onSectionChange={(section) => {
              if (section !== 'clientes') {
                navigate('/dashboard');
              }
            }}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            userType={user.tipo}
            onLogout={handleLogout}
          />
        )}
        <div className={`flex-1 w-full min-w-0 ${(user.tipo === 'admin' || user.tipo === 'entrenador') ? 'md:ml-64' : ''}`}>
          <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
            <div className="px-4 sm:px-6 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
                    <button
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      className="md:hidden text-white hover:text-brand-accent p-2"
                      aria-label="Toggle menu"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {sidebarOpen ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                      </svg>
                    </button>
                  )}
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Cargando...</p>
                    <h1 className="text-xl md:text-2xl font-bold text-white">Perfil del Cliente</h1>
                  </div>
                </div>
                <Button onClick={handleLogout} variant="danger" size="sm" className="text-xs md:text-sm hidden md:block">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </header>
          <div className="px-4 sm:px-6 py-4 md:py-8">
            <Card title="Cargando...">
              <p className="text-brand-medium">Cargando información del cliente...</p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="min-h-screen bg-white flex">
        {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
          <Sidebar 
            activeSection="clientes" 
            onSectionChange={(section) => {
              if (section !== 'clientes') {
                navigate('/dashboard');
              }
            }}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            userType={user.tipo}
            onLogout={handleLogout}
          />
        )}
        <div className={`flex-1 w-full min-w-0 ${(user.tipo === 'admin' || user.tipo === 'entrenador') ? 'md:ml-64' : ''}`}>
          <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
            <div className="px-4 sm:px-6 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
                    <button
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      className="md:hidden text-white hover:text-brand-accent p-2"
                      aria-label="Toggle menu"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {sidebarOpen ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                      </svg>
                    </button>
                  )}
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Error</p>
                    <h1 className="text-xl md:text-2xl font-bold text-white">Cliente no encontrado</h1>
                  </div>
                </div>
                <Button onClick={handleLogout} variant="danger" size="sm" className="text-xs md:text-sm hidden md:block">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </header>
          <div className="px-4 sm:px-6 py-4 md:py-8">
            <Card title="Error">
              <p className="text-brand-medium">Cliente no encontrado</p>
              <Button onClick={() => navigate('/dashboard')} variant="primary" className="mt-4">
                Volver al Dashboard
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const tipoPagoOptions = [
    { value: '', label: 'Seleccionar...' },
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'tarjeta', label: 'Tarjeta' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'otro', label: 'Otro' }
  ];

  const planOptions = planes.map(plan => ({
    value: plan.id,
    label: `${plan.nombre} - $${plan.precio} (${plan.duracionDias} días)`
  }));

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar */}
      {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
        <Sidebar 
          activeSection="clientes" 
          onSectionChange={(section) => {
            if (section !== 'clientes') {
              navigate('/dashboard');
            }
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userType={user.tipo}
          onLogout={handleLogout}
        />
      )}

      {/* Main Content */}
      <div className={`flex-1 w-full min-w-0 ${(user.tipo === 'admin' || user.tipo === 'entrenador') ? 'md:ml-64' : ''}`}>
        {/* Header */}
        <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                {/* Botón hamburguesa solo en móviles */}
                {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="md:hidden text-white hover:text-brand-accent p-2"
                    aria-label="Toggle menu"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {sidebarOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      )}
                    </svg>
                  </button>
                )}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="text-gray-300 hover:text-white transition-colors"
                      title="Volver al Dashboard"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                    </button>
                    <p className="text-sm text-gray-300">Perfil del Cliente</p>
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold text-white">
                    {cliente.nombre} {cliente.apellido}
                  </h1>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button onClick={handleLogout} variant="danger" size="sm" className="text-xs md:text-sm hidden md:block">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="px-4 sm:px-6 py-4 md:py-8 w-full">
          <div className="space-y-6">

      {/* Información Personal */}
      <Card
        title="Información Personal"
        headerActions={
          <Button onClick={() => setShowEditModal(true)} variant="info" size="sm">
            Editar
          </Button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-sm font-medium text-brand-medium">Nombre</span>
            <p className="text-brand-dark">{cliente.nombre} {cliente.apellido}</p>
          </div>
          {cliente.cedula && (
            <div>
              <span className="text-sm font-medium text-brand-medium">Cédula</span>
              <p className="text-brand-dark">{cliente.cedula}</p>
            </div>
          )}
          {cliente.email && (
            <div>
              <span className="text-sm font-medium text-brand-medium">Email</span>
              <p className="text-brand-dark">{cliente.email}</p>
            </div>
          )}
          {cliente.telefono && (
            <div>
              <span className="text-sm font-medium text-brand-medium">Teléfono</span>
              <p className="text-brand-dark">{cliente.telefono}</p>
            </div>
          )}
          {cliente.peso && (
            <div>
              <span className="text-sm font-medium text-brand-medium">Peso</span>
              <p className="text-brand-dark">{cliente.peso} kg</p>
            </div>
          )}
          <div>
            <span className="text-sm font-medium text-brand-medium">Estado</span>
            <div className="mt-1">
              <Badge variant={cliente.activo ? 'success' : 'danger'}>
                {cliente.activo ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Membresía Actual */}
      <Card
        title="Membresía Actual"
        headerActions={
          <Button onClick={handleOpenRenovar} variant="primary" size="sm">
            {membresiaActiva ? 'Renovar Membresía' : 'Activar Membresía'}
          </Button>
        }
      >
        {membresiaActiva ? (
          <div className="bg-brand-light rounded-lg p-4 border border-gray-200">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="info">{membresiaActiva.tipo}</Badge>
                <Badge variant="success">Activa</Badge>
                {membresiaActiva.tipoPago && (
                  <Badge variant="indigo">{membresiaActiva.tipoPago}</Badge>
                )}
              </div>
              <span className="text-xl font-bold text-brand-dark">${membresiaActiva.precio}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-brand-medium">Inicio:</span>
                <span className="ml-2 font-semibold text-brand-dark">{formatDate(membresiaActiva.fechaInicio)}</span>
              </div>
              <div>
                <span className="text-brand-medium">Fin:</span>
                <span className="ml-2 font-semibold text-brand-dark">{formatDate(membresiaActiva.fechaFin)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-brand-medium mb-2">No hay membresía activa</p>
            <p className="text-sm text-brand-light mb-4">Haz clic en "Activar Membresía" para crear una nueva</p>
          </div>
        )}
      </Card>

      {/* Historial de Membresías */}
      <Card title={`Historial de Membresías (${membresias.length})`}>
        {membresias.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-brand-medium">No hay membresías registradas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {membresias.map((membresia) => (
              <div key={membresia.id} className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">{membresia.tipo}</Badge>
                    <Badge 
                      variant={
                        membresia.estado === 'activa' ? 'success' : 
                        membresia.estado === 'vencida' ? 'danger' : 
                        'secondary'
                      }
                    >
                      {membresia.estado === 'activa' ? 'Activa' : 
                       membresia.estado === 'vencida' ? 'Vencida' : 
                       'Cancelada'}
                    </Badge>
                    {membresia.tipoPago && (
                      <Badge variant="indigo">{membresia.tipoPago}</Badge>
                    )}
                  </div>
                  <span className="text-lg font-semibold text-brand-dark">${membresia.precio}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-brand-medium">
                  <div>
                    <span>Inicio: </span>
                    <span className="text-brand-dark font-semibold">{formatDate(membresia.fechaInicio)}</span>
                  </div>
                  <div>
                    <span>Fin: </span>
                    <span className="text-brand-dark font-semibold">{formatDate(membresia.fechaFin)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Códigos QR y Asistencias en Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Códigos QR - 1 columna */}
        {cliente.qrs && cliente.qrs.length > 0 && (
          <Card title="Códigos QR" className="lg:col-span-1">
            <div className="space-y-4">
              {cliente.qrs.map((qr) => (
                <div
                  key={qr.id}
                  onClick={() => setSelectedQR(qr)}
                  className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col items-center">
                    <div className="bg-white border border-gray-300 rounded p-2 mb-2">
                      <QRCodeSVG value={qr.codigo} size={120} />
                    </div>
                    <p className="text-xs font-mono font-bold text-brand-dark mb-2 break-all text-center">{qr.codigo}</p>
                    <Badge variant={qr.activo ? 'success' : 'danger'} className="text-xs">
                      {qr.activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                    {qr.fechaExpiracion && (
                      <p className="text-xs text-brand-medium mt-2 text-center">
                        Expira: {formatDate(qr.fechaExpiracion)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Asistencias - 2 columnas */}
        <Card title={`Registros de Asistencia (${asistencias.length})`} className="lg:col-span-2">
          {asistencias.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-brand-medium">No hay registros de asistencia</p>
            </div>
          ) : (
            <div className="relative overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
              <table className="w-full text-sm text-left text-brand-dark">
                <thead className="bg-brand-sidebar border-b border-gray-200">
                  <tr>
                    <th scope="col" className="px-4 py-2 font-medium text-white text-xs">
                      Fecha
                    </th>
                    <th scope="col" className="px-4 py-2 font-medium text-white text-xs">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {asistencias.map((asistencia) => (
                    <tr key={asistencia.id} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                      <th scope="row" className="px-4 py-2 font-medium text-brand-dark whitespace-nowrap text-xs">
                        {formatDateTime(asistencia.fecha)}
                      </th>
                      <td className="px-4 py-2">
                        <Badge variant="success" className="text-xs">Registrada</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modal Renovar Membresía */}
      <Modal
        isOpen={showRenovarModal}
        onClose={() => setShowRenovarModal(false)}
        title="Renovar Membresía"
        size="lg"
      >
        <form onSubmit={handleRenovar} className="space-y-4">
          <SelectField
            id="planId"
            name="planId"
            label="Plan de Membresía"
            value={renovarFormData.planId}
            onChange={handleRenovarChange}
            options={[{ value: '', label: 'Seleccionar...' }, ...planOptions]}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              id="fechaInicio"
              name="fechaInicio"
              label="Fecha de Inicio"
              type="date"
              value={renovarFormData.fechaInicio}
              onChange={handleRenovarChange}
              required
            />

            <InputField
              id="fechaFin"
              name="fechaFin"
              label="Fecha de Fin"
              type="date"
              value={renovarFormData.fechaFin}
              onChange={handleRenovarChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              id="precio"
              name="precio"
              label="Precio"
              type="number"
              value={renovarFormData.precio}
              onChange={handleRenovarChange}
              step="0.01"
              min="0"
              required
            />

            <SelectField
              id="tipoPago"
              name="tipoPago"
              label="Tipo de Pago"
              value={renovarFormData.tipoPago}
              onChange={handleRenovarChange}
              options={tipoPagoOptions}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" onClick={() => setShowRenovarModal(false)} variant="secondary">
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Renovar Membresía
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Editar Cliente */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Editar Cliente"
        size="lg"
      >
        <RegisterCliente
          cliente={cliente}
          isEdit={true}
          onSuccess={handleUpdateCliente}
        />
      </Modal>

      {/* Modal QR Completo */}
      {selectedQR && (
        <Modal
          isOpen={!!selectedQR}
          onClose={() => setSelectedQR(null)}
          title="Código QR de Acceso"
          size="sm"
        >
          <div className="flex flex-col items-center space-y-6">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6 w-full max-w-sm">
              <div className="text-center">
                <div className="bg-white rounded-lg p-4 mb-4 flex justify-center">
                  <QRCodeSVG value={selectedQR.codigo} size={250} />
                </div>
                <p className="text-sm font-mono font-bold text-brand-dark break-all mb-4">{selectedQR.codigo}</p>
                <div className="flex items-center justify-center space-x-4 text-sm">
                  <Badge variant={selectedQR.activo ? 'success' : 'danger'}>
                    {selectedQR.activo ? '✓ Activo' : '✗ Inactivo'}
                  </Badge>
                  {selectedQR.fechaExpiracion && (
                    <span className="text-brand-medium">
                      Expira: {formatDate(selectedQR.fechaExpiracion)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClienteViewPage;
