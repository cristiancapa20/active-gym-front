import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import { notificacionService } from '../../services/api';
import toast from 'react-hot-toast';

function NotificacionesSection({ user }) {
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todas'); // todas, no-leidas, leidas
  const [errorCargado, setErrorCargado] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notificacionToDelete, setNotificacionToDelete] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const cargar = async () => {
      if (isMounted) {
        await loadNotificaciones();
      }
    };
    
    cargar();
    
    // Escuchar evento personalizado para recargar notificaciones cuando llegue una nueva vía Socket.io
    const handleRecargarNotificaciones = () => {
      if (isMounted) {
        loadNotificaciones();
      }
    };
    
    window.addEventListener('recargar-notificaciones', handleRecargarNotificaciones);
    
    return () => {
      isMounted = false;
      window.removeEventListener('recargar-notificaciones', handleRecargarNotificaciones);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro]);

  const loadNotificaciones = async () => {
    try {
      setLoading(true);
      let response;
      
      if (filtro === 'no-leidas') {
        response = await notificacionService.getNoLeidas();
      } else if (filtro === 'leidas') {
        response = await notificacionService.getAll({ leida: 'true' });
      } else {
        response = await notificacionService.getAll();
      }

      console.log('Respuesta de notificaciones:', response);
      
      if (response && response.success) {
        const datos = response.data || [];
        console.log('Notificaciones cargadas:', datos.length, datos);
        setNotificaciones(datos);
        setErrorCargado(false);
      } else {
        console.warn('Respuesta sin success:', response);
        setNotificaciones([]);
        setErrorCargado(false);
      }
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      console.error('Detalles del error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setNotificaciones([]);
      
      // Solo mostrar error una vez y si no es un error esperado
      if (!errorCargado && error.response?.status !== 404) {
        setErrorCargado(true);
        toast.error(`Error al cargar notificaciones: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMarcarComoLeida = async (id) => {
    try {
      const response = await notificacionService.marcarComoLeida(id);
      if (response.success) {
        toast.success('Notificación marcada como leída');
        loadNotificaciones();
      }
    } catch (error) {
      toast.error('Error al marcar notificación como leída');
    }
  };

  const handleMarcarTodasComoLeidas = async () => {
    try {
      const response = await notificacionService.marcarTodasComoLeidas();
      if (response.success) {
        toast.success('Todas las notificaciones marcadas como leídas');
        loadNotificaciones();
      }
    } catch (error) {
      toast.error('Error al marcar notificaciones como leídas');
    }
  };

  const handleEliminar = (id) => {
    setNotificacionToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!notificacionToDelete) return;

    try {
      const response = await notificacionService.delete(notificacionToDelete);
      if (response.success) {
        toast.success('Notificación eliminada exitosamente');
        loadNotificaciones();
        setShowDeleteConfirm(false);
        setNotificacionToDelete(null);
      } else {
        toast.error('Error al eliminar notificación');
        setShowDeleteConfirm(false);
        setNotificacionToDelete(null);
      }
    } catch (error) {
      toast.error('Error al eliminar notificación');
      setShowDeleteConfirm(false);
      setNotificacionToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setNotificacionToDelete(null);
  };


  const getDayNumber = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.getDate().toString().padStart(2, '0');
  };

  const getDayName = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[date.getDay()];
  };

  if (user.tipo !== 'admin') {
    return (
      <Card title="Acceso Restringido">
        <p className="text-brand-medium">No tienes permisos para acceder a esta sección.</p>
      </Card>
    );
  }

  const notificacionesNoLeidas = notificaciones.filter(n => !n.leida).length;

  return (
    <div className="space-y-6 w-full">
      <div className="w-full">
        <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4 sm:mb-6">Notificaciones</h2>

        <Card
          headerActions={
            <div className="flex gap-2">
              {notificacionesNoLeidas > 0 && (
                <Button
                  onClick={handleMarcarTodasComoLeidas}
                  variant="info"
                  size="sm"
                >
                  Marcar todas como leídas
                </Button>
              )}
            </div>
          }
          className="w-full"
        >
          {/* Filtros */}
          <div className="mb-4 flex flex-wrap gap-2">
            <Button
              onClick={() => setFiltro('todas')}
              variant={filtro === 'todas' ? 'primary' : 'secondary'}
              size="sm"
            >
              Todas ({notificaciones.length})
            </Button>
            <Button
              onClick={() => setFiltro('no-leidas')}
              variant={filtro === 'no-leidas' ? 'primary' : 'secondary'}
              size="sm"
            >
              No leídas ({notificacionesNoLeidas})
            </Button>
            <Button
              onClick={() => setFiltro('leidas')}
              variant={filtro === 'leidas' ? 'primary' : 'secondary'}
              size="sm"
            >
              Leídas ({notificaciones.filter(n => n.leida).length})
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-brand-medium">Cargando notificaciones...</p>
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-brand-medium">No hay notificaciones</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notificaciones.map((notificacion) => {
                // Usar fecha de vencimiento si existe, sino usar fecha de creación
                return (
                  <div
                    key={notificacion.id}
                    className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row">
                      {/* Sección izquierda - Fecha de vencimiento */}
                      {notificacion.fechaVencimiento && (
                        <div className="bg-gray-100 px-5 py-6 sm:py-8 flex flex-row sm:flex-col items-center justify-center sm:min-w-[90px] border-b sm:border-b-0 sm:border-r border-gray-200">
                          <div className="text-4xl sm:text-5xl font-bold text-brand-dark mb-0 sm:mb-2 mr-3 sm:mr-0">
                            {getDayNumber(notificacion.fechaVencimiento)}
                          </div>
                          <div className="text-sm font-semibold text-brand-medium uppercase">
                            {getDayName(notificacion.fechaVencimiento)}
                          </div>
                        </div>
                      )}

                      {/* Sección derecha - Contenido */}
                      <div className="flex-1 p-5 sm:p-6">
                        <div className="mb-3">
                          <h3 className="text-xl sm:text-2xl font-bold text-brand-dark mb-3">
                            {notificacion.titulo}
                          </h3>
                        </div>

                        <p className="text-sm text-brand-medium mb-4 leading-relaxed">
                          {notificacion.mensaje}
                        </p>

                        {/* Información del cliente y días restantes */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-brand-dark pt-3 border-t border-gray-100">
                          {notificacion.cliente && (
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4 text-brand-medium"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                              <span className="font-semibold">
                                {notificacion.cliente.nombre}{' '}
                                {notificacion.cliente.apellido}
                              </span>
                            </div>
                          )}
                          {notificacion.diasRestantes !== null && (
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4 text-brand-medium"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <span className="font-semibold text-brand-dark">
                                Vence en {notificacion.diasRestantes} día{notificacion.diasRestantes !== 1 ? 's' : ''}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Botones de acción al final */}
                        <div className="flex gap-2 items-center justify-between mt-4 pt-4 border-t border-gray-100">
                          <Badge
                            variant={notificacion.leida ? 'default' : 'success'}
                            className="text-xs"
                          >
                            {notificacion.leida ? 'Leída' : 'Nueva'}
                          </Badge>
                          <div className="flex gap-2">
                            {!notificacion.leida && (
                              <Button
                                onClick={() => handleMarcarComoLeida(notificacion.id)}
                                variant="success"
                                size="sm"
                                className="text-xs whitespace-nowrap"
                              >
                                Marcar leída
                              </Button>
                            )}
                            <Button
                              onClick={() => handleEliminar(notificacion.id)}
                              variant="danger"
                              size="sm"
                              className="text-xs whitespace-nowrap"
                            >
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Modal de Confirmación de Eliminación */}
        <Modal
          isOpen={showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirmar Eliminación"
          size="sm"
          footer={
            <div className="flex justify-end space-x-3">
              <Button onClick={cancelDelete} variant="danger">
                Cancelar
              </Button>
              <Button onClick={confirmDelete} variant="danger">
                Eliminar
              </Button>
            </div>
          }
        >
          <p className="text-brand-dark">
            ¿Estás seguro de que deseas eliminar esta notificación? Esta acción no se puede deshacer.
          </p>
        </Modal>
      </div>
    </div>
  );
}

export default NotificacionesSection;
