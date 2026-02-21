import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sileo } from 'sileo';
import { authService, gymService, configuracionService } from '../services/api';
import Card from './ui/Card';
import Button from './ui/Button';
import InputField from './ui/InputField';
import Modal from './ui/Modal';

function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateGym, setShowCreateGym] = useState(false);
  const [selectedGym, setSelectedGym] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configuraciones, setConfiguraciones] = useState({});
  const [newGymData, setNewGymData] = useState({
    nombre: '',
    codigo: '',
    direccion: '',
    telefono: '',
    email: ''
  });

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.rol !== 'super_admin') {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadGyms();
  }, [navigate]);

  const loadGyms = async () => {
    try {
      setLoading(true);
      const response = await gymService.getAll();
      if (response.success) {
        setGyms(response.data || []);
      } else {
        sileo.error({ title: 'Error al cargar gimnasios' });
      }
    } catch (error) {
      console.error('Error al cargar gimnasios:', error);
      sileo.error({ title: 'Error al cargar gimnasios' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGym = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (selectedGym) {
        // Actualizar gym existente
        response = await gymService.update(selectedGym.id, newGymData);
        if (response.success) {
          sileo.success({ title: 'Gimnasio actualizado exitosamente' });
        }
      } else {
        // Crear nuevo gym
        response = await gymService.create(newGymData);
        if (response.success) {
          sileo.success({ title: 'Gimnasio creado exitosamente' });
        }
      }
      
      if (response.success) {
        setShowCreateGym(false);
        setSelectedGym(null);
        setNewGymData({ nombre: '', codigo: '', direccion: '', telefono: '', email: '' });
        loadGyms();
      } else {
        sileo.error({ title: response.message || 'Error al procesar gimnasio' });
      }
    } catch (error) {
      console.error('Error al procesar gimnasio:', error);
      sileo.error({ title: 'Error al procesar gimnasio' });
    }
  };

  const handleOpenConfig = async (gym) => {
    setSelectedGym(gym);
    try {
      const response = await configuracionService.getAll(gym.id);
      if (response.success) {
        setConfiguraciones(response.data || {});
        setShowConfigModal(true);
      } else {
        sileo.error({ title: 'Error al cargar configuraciones' });
      }
    } catch (error) {
      console.error('Error al cargar configuraciones:', error);
      sileo.error({ title: 'Error al cargar configuraciones' });
    }
  };

  const handleToggleModulo = async (clave) => {
    if (!selectedGym) return;
    
    const valorActual = configuraciones[clave] !== false;
    const nuevoValor = !valorActual;

    try {
      const response = await configuracionService.update(
        selectedGym.id,
        clave,
        nuevoValor
      );
      if (response.success) {
        setConfiguraciones(prev => ({
          ...prev,
          [clave]: nuevoValor
        }));
        sileo.success({ title: `Módulo ${nuevoValor ? 'activado' : 'desactivado'}` });
      } else {
        sileo.error({ title: 'Error al actualizar configuración' });
      }
    } catch (error) {
      console.error('Error al actualizar configuración:', error);
      sileo.error({ title: 'Error al actualizar configuración' });
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const modulos = [
    { clave: 'modulo_qr', nombre: 'Módulo QR', icon: '📱' },
    { clave: 'modulo_notificaciones', nombre: 'Módulo Notificaciones', icon: '🔔' },
    { clave: 'modulo_entrenadores', nombre: 'Módulo Entrenadores', icon: '💪' },
    { clave: 'modulo_asistencia', nombre: 'Módulo Asistencia', icon: '✅' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-300 mb-1">Super Administrador</p>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                {user?.nombre || 'Super Admin'}
              </h1>
            </div>
            <Button onClick={handleLogout} variant="danger" size="sm">
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="px-4 sm:px-6 py-4 md:py-8">
        <Card title="Gestión de Gimnasios">
          <div className="mb-6">
            <Button 
              onClick={() => setShowCreateGym(true)} 
              variant="primary"
            >
              + Nuevo Gimnasio
            </Button>
          </div>

          {gyms.length === 0 ? (
            <p className="text-brand-medium text-center py-8">
              No hay gimnasios registrados. Crea el primero.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gyms.map((gym) => (
                <div
                  key={gym.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-brand-dark mb-1">
                        {gym.nombre}
                      </h3>
                      <p className="text-sm text-brand-medium">Código: {gym.codigo}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${
                      gym.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {gym.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  
                  {gym.direccion && (
                    <p className="text-sm text-brand-medium mb-2">
                      📍 {gym.direccion}
                    </p>
                  )}
                  
                  {gym.telefono && (
                    <p className="text-sm text-brand-medium mb-2">
                      📞 {gym.telefono}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={() => handleOpenConfig(gym)}
                      variant="primary"
                      size="sm"
                      className="flex-1"
                    >
                      ⚙️ Configurar
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedGym(gym);
                        setNewGymData({
                          nombre: gym.nombre,
                          codigo: gym.codigo,
                          direccion: gym.direccion || '',
                          telefono: gym.telefono || '',
                          email: gym.email || ''
                        });
                        setShowCreateGym(true);
                      }}
                      variant="info"
                      size="sm"
                      className="flex-1"
                    >
                      ✏️ Editar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Modal Crear/Editar Gym */}
      <Modal
        isOpen={showCreateGym}
        title={selectedGym ? "Editar Gimnasio" : "Crear Nuevo Gimnasio"}
        onClose={() => {
          setShowCreateGym(false);
          setSelectedGym(null);
          setNewGymData({ nombre: '', codigo: '', direccion: '', telefono: '', email: '' });
        }}
      >
          <form onSubmit={handleCreateGym} className="space-y-4">
            <InputField
              label="Nombre"
              value={newGymData.nombre}
              onChange={(e) => setNewGymData({ ...newGymData, nombre: e.target.value })}
              required
            />
            <InputField
              label="Código (único)"
              value={newGymData.codigo}
              onChange={(e) => setNewGymData({ ...newGymData, codigo: e.target.value })}
              required
              disabled={!!selectedGym}
            />
            <InputField
              label="Dirección"
              value={newGymData.direccion}
              onChange={(e) => setNewGymData({ ...newGymData, direccion: e.target.value })}
            />
            <InputField
              label="Teléfono"
              value={newGymData.telefono}
              onChange={(e) => setNewGymData({ ...newGymData, telefono: e.target.value })}
            />
            <InputField
              label="Email"
              type="email"
              value={newGymData.email}
              onChange={(e) => setNewGymData({ ...newGymData, email: e.target.value })}
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" className="flex-1">
                {selectedGym ? 'Guardar Cambios' : 'Crear'}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setShowCreateGym(false);
                  setSelectedGym(null);
                  setNewGymData({ nombre: '', codigo: '', direccion: '', telefono: '', email: '' });
                }}
                variant="secondary"
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Modal>

      {/* Modal Configuración */}
      <Modal
        isOpen={showConfigModal && !!selectedGym}
        title={selectedGym ? `Configuración - ${selectedGym.nombre}` : 'Configuración'}
        onClose={() => {
          setShowConfigModal(false);
          setSelectedGym(null);
        }}
      >
          <div className="space-y-4">
            {modulos.map((modulo) => {
              const estaActivo = configuraciones[modulo.clave] !== false;
              
              return (
                <div
                  key={modulo.clave}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    estaActivo
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{modulo.icon}</span>
                      <span className="font-semibold text-brand-dark">
                        {modulo.nombre}
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={estaActivo}
                        onChange={() => handleToggleModulo(modulo.clave)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </Modal>
    </div>
  );
}

export default SuperAdminDashboard;
