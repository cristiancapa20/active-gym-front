import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { sileo } from 'sileo';
import { authService, clienteService, entrenadorService, asistenciaService, notificacionService, configuracionService, gymService } from '../services/api';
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
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState(null);
  const [notificaciones, setNotificaciones] = useState([]);
  const [asistenciasRecientes, setAsistenciasRecientes] = useState([]);
  const [entrenadores, setEntrenadores] = useState([]);
  const [showRegisterEntrenadorForm, setShowRegisterEntrenadorForm] = useState(false);
  const [editingEntrenador, setEditingEntrenador] = useState(null);
  const [showDeleteConfirmEntrenador, setShowDeleteConfirmEntrenador] = useState(false);
  const [entrenadorToDelete, setEntrenadorToDelete] = useState(null);
  const [configuraciones, setConfiguraciones] = useState({});
  const [gymName, setGymName] = useState('');
  const socketInitialized = useRef(false);

  // Funciones de carga de datos (definidas antes de los useEffect)
  const loadClienteData = async (clienteId) => {
    try {
      const response = await clienteService.getById(clienteId);
      if (response.success) {
        setClienteData(response.data);
      }
      return response;
    } catch (error) {
      console.error('Error al cargar datos del cliente:', error);
      throw error;
    }
  };

  const loadClientes = async () => {
    try {
      const response = await clienteService.getAll();
      if (response.success) {
        setClientes(response.data || []);
      } else {
        setClientes([]);
      }
      return response;
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setClientes([]);
      return { success: false, error };
    }
  };

  const loadEntrenadores = async () => {
    try {
      const response = await entrenadorService.getAll();
      if (response.success) {
        setEntrenadores(response.data || []);
      } else {
        setEntrenadores([]);
      }
      return response;
    } catch (error) {
      console.error('Error al cargar entrenadores:', error);
      setEntrenadores([]);
      return { success: false, error };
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
      } else {
        setNotificaciones([]);
      }
      return response;
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      setNotificaciones([]);
      return { success: false, error };
    }
  };

  const loadAsistenciasRecientes = async () => {
    try {
      const response = await asistenciaService.getAll();
      if (response && response.success) {
        const datos = response.data || [];
        // Ordenar por fecha (más recientes primero) y tomar solo las primeras 5
        const asistenciasOrdenadas = datos
          .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
          .slice(0, 5);
        setAsistenciasRecientes(asistenciasOrdenadas);
      } else {
        setAsistenciasRecientes([]);
      }
      return response;
    } catch (error) {
      console.error('Error al cargar asistencias recientes:', error);
      setAsistenciasRecientes([]);
      return { success: false, error };
    }
  };

  const loadConfiguraciones = async () => {
    if (!user?.gymId) {
      setConfiguraciones({});
      return { success: false };
    }
    
    try {
      const response = await configuracionService.getAll(user.gymId);
      if (response && response.success) {
        setConfiguraciones(response.data || {});
      } else {
        setConfiguraciones({});
      }
      return response;
    } catch (error) {
      console.error('Error al cargar configuraciones:', error);
      setConfiguraciones({});
      return { success: false, error };
    }
  };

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

    // Si es admin o entrenador, cargar datos
    if (currentUser.tipo === 'admin' || currentUser.tipo === 'entrenador') {
      // Cargar datos en paralelo y luego establecer loading en false
      // Usar allSettled para que incluso si alguna falla, el loading se establezca en false
      // Nota: loadConfiguraciones necesita user.gymId, así que se carga después de setUser
      Promise.allSettled([
        loadClientes(),
        loadEntrenadores(),
        loadNotificaciones(),
        loadAsistenciasRecientes()
      ]).then(() => {
        setLoading(false);
      }).catch((error) => {
        console.error('Error en carga de datos:', error);
        setLoading(false);
      });
    } else if (currentUser.tipo === 'cliente') {
      // Si es cliente, cargar sus datos completos
      loadClienteData(currentUser.id).then(() => {
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }

    // Inicializar Socket.io solo una vez (admin y entrenador)
    if (!socketInitialized.current && (currentUser.tipo === 'admin' || currentUser.tipo === 'entrenador')) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Cargar configuraciones y nombre del gym cuando user cambie y tenga gymId
  useEffect(() => {
    if (user && user.gymId && user.rol !== 'super_admin') {
      loadConfiguraciones();
      gymService.getById(user.gymId).then((response) => {
        if (response.success && response.data?.nombre) {
          setGymName(response.data.nombre);
        }
      }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.gymId]);

  // Efecto para redirigir entrenadores si intentan acceder a la sección de entrenadores
  useEffect(() => {
    if (user && user.tipo === 'entrenador' && activeSection === 'entrenadores') {
      setActiveSection('inicio');
    }
  }, [user, activeSection]);

  // Efecto para escuchar eventos de nuevas notificaciones
  useEffect(() => {
    if (user && (user.tipo === 'admin' || user.tipo === 'entrenador')) {
      const cleanup = onNuevaNotificacion((data) => {
        if (data && data.success && data.data) {
          const nuevaNotificacion = data.data;
          
          // Mostrar toast de notificación
          sileo.success({ 
            title: `Nueva notificación: ${nuevaNotificacion.titulo}`,
            duration: 4000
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
      
      const response = await sileo.promise(
        updatePromise,
        {
          loading: 'Guardando cambios...',
          success: 'Cliente actualizado exitosamente!',
          error: 'Error al actualizar cliente.'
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
        sileo.error({ title: 'Cliente eliminado exitosamente' });
        setSuccessMessage('Cliente eliminado exitosamente!');
        setErrorMessage('');
        setTimeout(() => setSuccessMessage(''), 5000);
        loadClientes();
        setShowDeleteConfirm(false);
        setClienteToDelete(null);
      } else {
        sileo.error({ title: 'Error al eliminar cliente' });
        setErrorMessage(response.message || 'Error al eliminar cliente');
        setSuccessMessage('');
        setShowDeleteConfirm(false);
        setClienteToDelete(null);
      }
    } catch (error) {
      sileo.error({ title: 'Error al conectar con el servidor' });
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

  // Funciones para manejar entrenadores
  const handleEntrenadorRegistered = () => {
    setShowRegisterEntrenadorForm(false);
    setSuccessMessage('Entrenador registrado exitosamente!');
    setTimeout(() => setSuccessMessage(''), 5000);
    loadEntrenadores();
  };

  const handleEditEntrenador = (entrenador) => {
    setEditingEntrenador(entrenador);
    setShowRegisterEntrenadorForm(false);
  };

  const handleCancelEditEntrenador = () => {
    setEditingEntrenador(null);
  };

  const handleUpdateEntrenador = async (updatedData) => {
    try {
      const updatePromise = entrenadorService.update(editingEntrenador.id, updatedData);
      
      const response = await sileo.promise(
        updatePromise,
        {
          loading: 'Guardando cambios...',
          success: 'Entrenador actualizado exitosamente!',
          error: 'Error al actualizar entrenador.'
        }
      );
      
      if (response.success) {
        setErrorMessage('');
        setEditingEntrenador(null);
        loadEntrenadores();
      } else {
        setErrorMessage(response.message || 'Error al actualizar entrenador');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
    }
  };

  const handleDeleteEntrenador = (entrenadorId, entrenadorNombre) => {
    setEntrenadorToDelete({ id: entrenadorId, nombre: entrenadorNombre });
    setShowDeleteConfirmEntrenador(true);
  };

  const confirmDeleteEntrenador = async () => {
    if (!entrenadorToDelete) return;

    try {
      const response = await entrenadorService.delete(entrenadorToDelete.id);
      if (response.success) {
        sileo.success({ title: 'Entrenador eliminado exitosamente' });
        setSuccessMessage('Entrenador eliminado exitosamente!');
        setErrorMessage('');
        loadEntrenadores();
      } else {
        setErrorMessage(response.message || 'Error al eliminar entrenador');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error al conectar con el servidor');
    } finally {
      setShowDeleteConfirmEntrenador(false);
      setEntrenadorToDelete(null);
    }
  };

  const cancelDeleteEntrenador = () => {
    setShowDeleteConfirmEntrenador(false);
    setEntrenadorToDelete(null);
  };

  const handleViewCliente = (cliente) => {
    // Navegar a la página del cliente
    navigate(`/cliente/${cliente.id}`);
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
            clientes={clientes || []}
            clienteData={clienteData}
            notificaciones={notificaciones || []}
            asistenciasRecientes={asistenciasRecientes || []}
            onNavigateToClientes={() => {
              setActiveSection('clientes');
              setShowRegisterForm(true);
            }}
            onNavigateToNotificaciones={() => setActiveSection('notificaciones')}
            onShowQRScanner={() => setShowQRScanner(true)}
            formatDateTime={formatDateTime}
            moduloQR={configuraciones.modulo_qr !== false}
            moduloNotificaciones={configuraciones.modulo_notificaciones !== false}
          />
        );
      case 'clientes':
        return (
          <ClientesSection
            user={user}
            clientes={clientes || []}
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
            moduloQR={configuraciones.modulo_qr !== false}
          />
        );
      case 'entrenadores':
        // Verificar si el módulo de entrenadores está activo
        if (configuraciones.modulo_entrenadores === false) {
          return (
            <div className="w-full">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4">Módulo Desactivado</h2>
                <p className="text-brand-medium">El módulo de entrenadores está desactivado. Contacta al administrador para activarlo.</p>
              </div>
            </div>
          );
        }
        // Los entrenadores no pueden acceder a esta sección
        if (user.tipo === 'entrenador') {
          return (
            <div className="w-full">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4">Acceso Restringido</h2>
                <p className="text-brand-medium">No tienes permisos para acceder a esta sección.</p>
              </div>
            </div>
          );
        }
        return (
          <EntrenadoresSection
            user={user}
            entrenadores={entrenadores}
            showRegisterForm={showRegisterEntrenadorForm}
            editingEntrenador={editingEntrenador}
            onToggleRegisterForm={() => setShowRegisterEntrenadorForm(!showRegisterEntrenadorForm)}
            onEntrenadorRegistered={handleEntrenadorRegistered}
            onCancelEdit={handleCancelEditEntrenador}
            onUpdateEntrenador={handleUpdateEntrenador}
            onEditEntrenador={handleEditEntrenador}
            onDeleteEntrenador={handleDeleteEntrenador}
          />
        );
      case 'notificaciones':
        // Verificar si el módulo de notificaciones está activo
        if (configuraciones.modulo_notificaciones === false) {
          return (
            <div className="w-full">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4">Módulo Desactivado</h2>
                <p className="text-brand-medium">El módulo de notificaciones está desactivado. Contacta al administrador para activarlo.</p>
              </div>
            </div>
          );
        }
        return <NotificacionesSection user={user} />;
      case 'configuracion':
        // Esta sección ya no está disponible para admins normales
        // Solo super_admin puede gestionar configuraciones desde su dashboard
        return (
          <div className="w-full">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4">Configuración</h2>
              <p className="text-brand-medium">
                La configuración de módulos solo está disponible para el super administrador.
                Contacta al super administrador para gestionar los módulos de tu gimnasio.
              </p>
            </div>
          </div>
        );
      default:
        return (
          <InicioSection
            user={user}
            clientes={clientes || []}
            clienteData={clienteData}
            notificaciones={notificaciones || []}
            asistenciasRecientes={asistenciasRecientes || []}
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
      {(user.tipo === 'admin' || user.tipo === 'entrenador') && (
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userType={user.tipo}
          userRol={user.rol}
          onLogout={handleLogout}
          configuraciones={configuraciones}
          gymName={gymName}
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
                <div>
                  <p className="text-sm text-gray-300 mb-1">Bienvenido de vuelta,</p>
                  <h1 className="text-xl md:text-2xl font-bold text-white">
                    {user.nombre} {user.apellido || ''}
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

        <div className="px-4 sm:px-6 py-4 md:py-8 w-full">
          {/* Mensajes */}
          <MessageAlert type="success" message={successMessage} className="mb-6" />
          <MessageAlert type="error" message={errorMessage} className="mb-6" />

          {/* Contenido según sección activa o panel de cliente */}
          {user.tipo === 'admin' || user.tipo === 'entrenador' ? (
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
          {showQRScanner && configuraciones.modulo_qr !== false && (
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

          {/* Modal de Confirmación de Eliminación de Cliente */}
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

          {/* Modal de Confirmación de Eliminación de Entrenador */}
          <Modal
            isOpen={showDeleteConfirmEntrenador}
            onClose={cancelDeleteEntrenador}
            title="Confirmar Eliminación"
            size="sm"
            footer={
              <div className="flex justify-end space-x-3">
                <Button onClick={cancelDeleteEntrenador} variant="danger">
                  Cancelar
                </Button>
                <Button onClick={confirmDeleteEntrenador} variant="danger">
                  Eliminar
                </Button>
              </div>
            }
          >
            <p className="text-brand-dark">
              ¿Estás seguro de que deseas eliminar al entrenador <strong>{entrenadorToDelete?.nombre}</strong>?
            </p>
            <p className="text-brand-medium text-sm mt-2">
              Esta acción no se puede deshacer.
            </p>
          </Modal>

          {/* Modal de Detalles del Cliente */}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
