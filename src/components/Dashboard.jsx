import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService, clienteService, asistenciaService, notificacionService } from '../services/api';
import { initSocket, disconnectSocket, onNuevaNotificacion } from '../services/socket';
import QRScanner from './QRScanner';
import Button from './ui/Button';
import MessageAlert from './ui/MessageAlert';
import Modal from './ui/Modal';
import Sidebar from './ui/Sidebar';
import InicioSection from './sections/InicioSection';
import ClientesSection from './sections/ClientesSection';
import EntrenadoresSection from './sections/EntrenadoresSection';
import NotificacionesSection from './sections/NotificacionesSection';
import ClienteDetailModal from './sections/ClienteDetailModal';
import ClienteView from './sections/ClienteView';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('inicio');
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState(null);
  const [notificaciones, setNotificaciones] = useState([]);
  const [asistenciasRecientes, setAsistenciasRecientes] = useState([]);
  const socketInitialized = useRef(false);

  // Efecto para detectar tamaño de ventana
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    setLoading(false);

    // Si es admin, cargar clientes, notificaciones y asistencias recientes
    if (currentUser.tipo === 'admin') {
      loadClientes();
      loadNotificaciones();
      loadAsistenciasRecientes();
    } else if (currentUser.tipo === 'cliente') {
      // Si es cliente, cargar sus datos completos
      loadClienteData(currentUser.id);
    }

    // Inicializar Socket.io solo una vez
    if (!socketInitialized.current && currentUser.tipo === 'admin') {
      initSocket();
      socketInitialized.current = true;
    }

    // Cleanup: desconectar socket al desmontar
    return () => {
      if (socketInitialized.current) {
        disconnectSocket();
        socketInitialized.current = false;
      }
    };
  }, [navigate]);

  // Efecto para escuchar eventos de nuevas notificaciones
  useEffect(() => {
    if (user && user.tipo === 'admin') {
      const cleanup = onNuevaNotificacion((data) => {
        if (data && data.success && data.data) {
          const nuevaNotificacion = data.data;
          
          // Mostrar toast de notificación
          toast.success(`Nueva notificación: ${nuevaNotificacion.titulo}`, {
            duration: 4000,
            icon: '🔔'
          });

          // Actualizar lista de notificaciones recientes (widget)
          setNotificaciones((prev) => {
            const nuevas = [nuevaNotificacion, ...prev];
            // Mantener solo las 3 más recientes
            return nuevas.slice(0, 3);
          });

          // Si estamos en la sección de notificaciones, recargar la lista completa
          if (activeSection === 'notificaciones') {
            // Disparar evento personalizado para que NotificacionesSection recargue
            window.dispatchEvent(new CustomEvent('recargar-notificaciones'));
          }
        }
      });

      return cleanup;
    }
  }, [user, activeSection]);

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

  const loadNotificaciones = async () => {
    try {
      const response = await notificacionService.getNoLeidas();
      if (response && response.success) {
        const datos = response.data || [];
        // Ordenar por fecha de creación (más recientes primero) y tomar solo las primeras 3
        const notificacionesOrdenadas = datos
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 3);
        setNotificaciones(notificacionesOrdenadas);
      }
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      setNotificaciones([]);
    }
  };

  const loadAsistenciasRecientes = async () => {
    try {
      const response = await asistenciaService.getAll();
      if (response && response.success) {
        const datos = response.data || [];
        // Ordenar por fecha de entrada (más recientes primero) y tomar solo las primeras 5
        const asistenciasOrdenadas = datos
          .sort((a, b) => new Date(b.fechaEntrada) - new Date(a.fechaEntrada))
          .slice(0, 5);
        setAsistenciasRecientes(asistenciasOrdenadas);
      }
    } catch (error) {
      console.error('Error al cargar asistencias recientes:', error);
      setAsistenciasRecientes([]);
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
      const updatePromise = clienteService.update(editingCliente.id, updatedData);
      
      const response = await toast.promise(
        updatePromise,
        {
          loading: 'Guardando cambios...',
          success: <b>Cliente actualizado exitosamente!</b>,
          error: <b>Error al actualizar cliente.</b>,
        }
      );
      
      if (response.success) {
        setErrorMessage('');
        setEditingCliente(null);
        loadClientes();
      } else {
        setErrorMessage(response.message || 'Error al actualizar cliente');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
    }
  };

  const handleDeleteCliente = (clienteId, clienteNombre) => {
    setClienteToDelete({ id: clienteId, nombre: clienteNombre });
    setShowDeleteConfirm(true);
  };

  const confirmDeleteCliente = async () => {
    if (!clienteToDelete) return;

    try {
      const response = await clienteService.delete(clienteToDelete.id);
      if (response.success) {
        toast.error('Cliente eliminado exitosamente');
        setSuccessMessage('Cliente eliminado exitosamente!');
        setErrorMessage('');
        setTimeout(() => setSuccessMessage(''), 5000);
        loadClientes();
        setShowDeleteConfirm(false);
        setClienteToDelete(null);
      } else {
        toast.error('Error al eliminar cliente');
        setErrorMessage(response.message || 'Error al eliminar cliente');
        setSuccessMessage('');
        setShowDeleteConfirm(false);
        setClienteToDelete(null);
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor');
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
      setSuccessMessage('');
      setShowDeleteConfirm(false);
      setClienteToDelete(null);
    }
  };

  const cancelDeleteCliente = () => {
    setShowDeleteConfirm(false);
    setClienteToDelete(null);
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

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'inicio':
        return (
          <InicioSection
            user={user}
            clientes={clientes}
            clienteData={clienteData}
            notificaciones={notificaciones}
            asistenciasRecientes={asistenciasRecientes}
            onNavigateToClientes={() => {
              setActiveSection('clientes');
              setShowRegisterForm(true);
            }}
            onNavigateToNotificaciones={() => setActiveSection('notificaciones')}
            onShowQRScanner={() => setShowQRScanner(true)}
            formatDateTime={formatDateTime}
          />
        );
      case 'clientes':
        return (
          <ClientesSection
            user={user}
            clientes={clientes}
            showRegisterForm={showRegisterForm}
            editingCliente={editingCliente}
            onToggleRegisterForm={() => setShowRegisterForm(!showRegisterForm)}
            onClienteRegistered={handleClienteRegistered}
            onCancelEdit={handleCancelEdit}
            onUpdateCliente={handleUpdateCliente}
            onViewCliente={handleViewCliente}
            onEditCliente={handleEditCliente}
            onDeleteCliente={handleDeleteCliente}
            onShowQRScanner={() => setShowQRScanner(true)}
            formatDate={formatDate}
          />
        );
      case 'entrenadores':
        return <EntrenadoresSection />;
      case 'notificaciones':
        return <NotificacionesSection user={user} />;
      default:
        return (
          <InicioSection
            user={user}
            clientes={clientes}
            clienteData={clienteData}
            notificaciones={notificaciones}
            asistenciasRecientes={asistenciasRecientes}
            onNavigateToClientes={() => {
              setActiveSection('clientes');
              setShowRegisterForm(true);
            }}
            onNavigateToNotificaciones={() => setActiveSection('notificaciones')}
            onShowQRScanner={() => setShowQRScanner(true)}
            formatDateTime={formatDateTime}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar */}
      {user.tipo === 'admin' && (
        <Sidebar 
          activeSection={activeSection} 
          onSectionChange={setActiveSection}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className={`flex-1 w-full min-w-0 ${user.tipo === 'admin' ? 'md:ml-64' : ''}`}>
        {/* Header */}
        <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                {/* Botón hamburguesa solo en móviles */}
                {user.tipo === 'admin' && (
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
                  <p className="text-sm text-gray-300 mb-1">Bienvenido de vuelta,</p>
                  <h1 className="text-xl md:text-2xl font-bold text-white">
                    {user.nombre} {user.apellido || ''}
                  </h1>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button onClick={handleLogout} variant="danger" size="sm" className="text-xs md:text-sm">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="px-4 sm:px-6 py-4 md:py-8 w-full">
          {/* Mensajes */}
          <MessageAlert type="success" message={successMessage} className="mb-6" />
          <MessageAlert type="error" message={errorMessage} className="mb-6" />

          {/* Contenido según sección activa o panel de cliente */}
          {user.tipo === 'admin' ? (
            renderSectionContent()
          ) : (
            <ClienteView
              clienteData={clienteData}
              user={user}
              formatDate={formatDate}
              windowWidth={windowWidth}
            />
          )}

          {/* Escáner de QR */}
          {showQRScanner && (
            <QRScanner
              onScanSuccess={(cliente, asistencia) => {
                setSuccessMessage(`Asistencia registrada: ${cliente.nombre} ${cliente.apellido}`);
                setTimeout(() => setSuccessMessage(''), 5000);
                // Recargar asistencias recientes después de registrar una nueva
                if (user.tipo === 'admin') {
                  loadAsistenciasRecientes();
                }
              }}
              onClose={() => setShowQRScanner(false)}
            />
          )}

          {/* Modal de Confirmación de Eliminación */}
          <Modal
            isOpen={showDeleteConfirm}
            onClose={cancelDeleteCliente}
            title="Confirmar Eliminación"
            size="sm"
            footer={
              <div className="flex justify-end space-x-3">
                <Button onClick={cancelDeleteCliente} variant="danger">
                  Cancelar
                </Button>
                <Button onClick={confirmDeleteCliente} variant="danger">
                  Eliminar
                </Button>
              </div>
            }
          >
            <p className="text-brand-dark">
              ¿Estás seguro de que deseas eliminar al cliente <strong>{clienteToDelete?.nombre}</strong>?
            </p>
            <p className="text-brand-medium text-sm mt-2">
              Esta acción no se puede deshacer.
            </p>
          </Modal>

          {/* Modal de Detalles del Cliente */}
          <ClienteDetailModal
            cliente={viewingCliente}
            isOpen={!!viewingCliente}
            onClose={() => {
              setViewingCliente(null);
              setClienteAsistencias([]);
            }}
            asistencias={clienteAsistencias}
            loadingAsistencias={loadingAsistencias}
            windowWidth={windowWidth}
            formatDate={formatDate}
            formatDateTime={formatDateTime}
          />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
