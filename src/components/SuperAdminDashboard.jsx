import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sileo } from 'sileo';
import { authService, gymService, configuracionService } from '../services/api';
import Button from './ui/Button';
import InputField from './ui/InputField';
import Modal from './ui/Modal';

const SECTIONS = [
  { id: 'inicio', label: 'Inicio', icon: '🏠' },
  { id: 'gimnasios', label: 'Gimnasios', icon: '🏋️' }
];

const MODULOS = [
  { clave: 'modulo_qr', nombre: 'Módulo QR', icon: '📱' },
  { clave: 'modulo_notificaciones', nombre: 'Módulo Notificaciones', icon: '🔔' },
  { clave: 'modulo_entrenadores', nombre: 'Módulo Entrenadores', icon: '💪' },
  { clave: 'modulo_asistencia', nombre: 'Módulo Asistencia', icon: '✅' }
];

const EMPTY_GYM = { nombre: '', codigo: '', direccion: '', telefono: '', email: '' };

// ── Sidebar ──────────────────────────────────────────────────────────────────
function SuperAdminSidebar({ activeSection, onSectionChange, isOpen, onClose, onLogout }) {
  const handleItemClick = (id) => {
    onSectionChange(id);
    if (typeof window !== 'undefined' && window.innerWidth < 768) onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside className={`
        fixed w-64 bg-brand-sidebar shadow-lg min-h-screen z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 md:p-6 border-b border-brand-dark">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-brand-accent rounded flex items-center justify-center">
                <span className="text-white font-bold text-sm">N</span>
              </div>
              <h2 className="text-xl font-bold text-white">Nexus</h2>
            </div>
            <button
              onClick={onClose}
              className="md:hidden text-white hover:text-gray-300 text-2xl"
            >
              ×
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">Super Administrador</p>
        </div>

        <nav className="p-4 flex flex-col h-[calc(100vh-96px)]">
          <ul className="space-y-1 flex-1">
            {SECTIONS.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeSection === item.id
                      ? 'bg-brand-accent text-white font-semibold'
                      : 'text-gray-300 hover:bg-brand-dark hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>

          {onLogout && (
            <div className="pt-4 border-t border-brand-dark md:hidden">
              <Button onClick={onLogout} variant="danger" size="sm" className="w-full text-xs">
                Cerrar Sesión
              </Button>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}

// ── Sección Inicio ────────────────────────────────────────────────────────────
function InicioSuperAdmin({ gyms, onNavigateToGyms }) {
  const total = gyms.length;
  const activos = gyms.filter((g) => g.activo).length;
  const inactivos = gyms.filter((g) => !g.activo).length;

  const recent = [...gyms]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6 w-full">
      <h2 className="text-xl sm:text-2xl font-bold text-brand-dark">Resumen General</h2>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xs md:text-sm font-medium text-gray-600 mb-2">Total Gimnasios</h3>
          <p className="text-3xl md:text-4xl font-bold text-brand-dark">{total}</p>
        </div>

        <div className="bg-brand-dark rounded-lg p-4 md:p-6 text-white shadow-lg">
          <h3 className="text-xs md:text-sm font-medium text-gray-300 mb-2">Gimnasios Activos</h3>
          <p className="text-3xl md:text-4xl font-bold text-white">{activos}</p>
        </div>

        <div className="bg-brand-accent rounded-lg p-4 md:p-6 text-white shadow-lg">
          <h3 className="text-xs md:text-sm font-medium text-red-100 mb-2">Gimnasios Inactivos</h3>
          <p className="text-3xl md:text-4xl font-bold text-white">{inactivos}</p>
        </div>

        <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm sm:col-span-2 lg:col-span-1">
          <h3 className="text-xs md:text-sm font-medium text-gray-600 mb-2">Acciones Rápidas</h3>
          <div className="flex flex-col space-y-2 mt-3">
            <Button onClick={onNavigateToGyms} variant="primary" size="sm" className="w-full">
              + Nuevo Gimnasio
            </Button>
          </div>
        </div>
      </div>

      {/* Gimnasios recientes */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm md:text-base font-semibold text-brand-dark">
            🏋️ Gimnasios Recientes
          </h3>
          <Button onClick={onNavigateToGyms} variant="info" size="sm" className="text-xs">
            Ver todos
          </Button>
        </div>

        {recent.length > 0 ? (
          <div className="space-y-3">
            {recent.map((gym) => (
              <div
                key={gym.id}
                className="border-l-4 border-brand-accent pl-3 py-2 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm font-medium text-brand-dark">{gym.nombre}</p>
                    <p className="text-xs text-brand-medium mt-0.5">Código: {gym.codigo}</p>
                    {gym.direccion && (
                      <p className="text-xs text-gray-400 mt-0.5">📍 {gym.direccion}</p>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    gym.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {gym.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-brand-medium text-center py-4">
            No hay gimnasios registrados aún.
          </p>
        )}
      </div>
    </div>
  );
}

// ── Sección Gimnasios ─────────────────────────────────────────────────────────
function GimnasiosSection({ gyms, onCreateClick, onEditClick, onConfigClick }) {
  return (
    <div className="w-full">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-brand-dark">Gestión de Gimnasios</h2>
          <Button onClick={onCreateClick} variant="primary">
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
                    <h3 className="text-lg font-semibold text-brand-dark mb-1">{gym.nombre}</h3>
                    <p className="text-sm text-brand-medium">Código: {gym.codigo}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    gym.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {gym.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                {gym.direccion && (
                  <p className="text-sm text-brand-medium mb-2">📍 {gym.direccion}</p>
                )}
                {gym.telefono && (
                  <p className="text-sm text-brand-medium mb-2">📞 {gym.telefono}</p>
                )}
                {gym.email && (
                  <p className="text-sm text-brand-medium mb-2">✉️ {gym.email}</p>
                )}

                <div className="mt-4 flex gap-2">
                  <Button
                    onClick={() => onConfigClick(gym)}
                    variant="primary"
                    size="sm"
                    className="flex-1"
                  >
                    ⚙️ Configurar
                  </Button>
                  <Button
                    onClick={() => onEditClick(gym)}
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
      </div>
    </div>
  );
}

// ── Dashboard principal ───────────────────────────────────────────────────────
function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('inicio');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Gym form modal
  const [showGymModal, setShowGymModal] = useState(false);
  const [selectedGym, setSelectedGym] = useState(null);
  const [gymForm, setGymForm] = useState(EMPTY_GYM);

  // Config modal
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configuraciones, setConfiguraciones] = useState({});
  const [configGym, setConfigGym] = useState(null);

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

  const handleOpenCreate = () => {
    setSelectedGym(null);
    setGymForm(EMPTY_GYM);
    setShowGymModal(true);
  };

  const handleOpenEdit = (gym) => {
    setSelectedGym(gym);
    setGymForm({
      nombre: gym.nombre,
      codigo: gym.codigo,
      direccion: gym.direccion || '',
      telefono: gym.telefono || '',
      email: gym.email || ''
    });
    setShowGymModal(true);
  };

  const handleCloseGymModal = () => {
    setShowGymModal(false);
    setSelectedGym(null);
    setGymForm(EMPTY_GYM);
  };

  const handleSubmitGym = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (selectedGym) {
        response = await gymService.update(selectedGym.id, gymForm);
        if (response.success) sileo.success({ title: 'Gimnasio actualizado exitosamente' });
      } else {
        response = await gymService.create(gymForm);
        if (response.success) sileo.success({ title: 'Gimnasio creado exitosamente' });
      }

      if (response.success) {
        handleCloseGymModal();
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
    setConfigGym(gym);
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

  const handleCloseConfig = () => {
    setShowConfigModal(false);
    setConfigGym(null);
  };

  const handleToggleModulo = async (clave) => {
    if (!configGym) return;
    const nuevoValor = configuraciones[clave] === false ? true : !configuraciones[clave];
    try {
      const response = await configuracionService.update(configGym.id, clave, nuevoValor);
      if (response.success) {
        setConfiguraciones((prev) => ({ ...prev, [clave]: nuevoValor }));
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'inicio':
        return (
          <InicioSuperAdmin
            gyms={gyms}
            onNavigateToGyms={() => {
              setActiveSection('gimnasios');
              handleOpenCreate();
            }}
          />
        );
      case 'gimnasios':
        return (
          <GimnasiosSection
            gyms={gyms}
            onCreateClick={handleOpenCreate}
            onEditClick={handleOpenEdit}
            onConfigClick={handleOpenConfig}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar */}
      <SuperAdminSidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main content */}
      <div className="flex-1 w-full min-w-0 md:ml-64">
        {/* Header */}
        <header className="bg-brand-sidebar border-b border-brand-dark sticky top-0 z-30">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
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
                <div>
                  <p className="text-sm text-gray-300 mb-1">Super Administrador</p>
                  <h1 className="text-xl md:text-2xl font-bold text-white">
                    {user?.nombre || 'Super Admin'}
                  </h1>
                </div>
              </div>
              <Button onClick={handleLogout} variant="danger" size="sm" className="text-xs md:text-sm hidden md:block">
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="px-4 sm:px-6 py-4 md:py-8 w-full">
          {renderSection()}
        </div>
      </div>

      {/* Modal Crear / Editar Gimnasio */}
      <Modal
        isOpen={showGymModal}
        title={selectedGym ? 'Editar Gimnasio' : 'Crear Nuevo Gimnasio'}
        onClose={handleCloseGymModal}
      >
        <form onSubmit={handleSubmitGym} className="space-y-4">
          <InputField
            label="Nombre"
            value={gymForm.nombre}
            onChange={(e) => setGymForm({ ...gymForm, nombre: e.target.value })}
            required
          />
          <InputField
            label="Código (único)"
            value={gymForm.codigo}
            onChange={(e) => setGymForm({ ...gymForm, codigo: e.target.value })}
            required
            disabled={!!selectedGym}
          />
          <InputField
            label="Dirección"
            value={gymForm.direccion}
            onChange={(e) => setGymForm({ ...gymForm, direccion: e.target.value })}
          />
          <InputField
            label="Teléfono"
            value={gymForm.telefono}
            onChange={(e) => setGymForm({ ...gymForm, telefono: e.target.value })}
          />
          <InputField
            label="Email"
            type="email"
            value={gymForm.email}
            onChange={(e) => setGymForm({ ...gymForm, email: e.target.value })}
          />
          <div className="flex gap-2">
            <Button type="submit" variant="primary" className="flex-1">
              {selectedGym ? 'Guardar Cambios' : 'Crear'}
            </Button>
            <Button type="button" onClick={handleCloseGymModal} variant="secondary" className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Configuración de Módulos */}
      <Modal
        isOpen={showConfigModal && !!configGym}
        title={configGym ? `Configuración — ${configGym.nombre}` : 'Configuración'}
        onClose={handleCloseConfig}
      >
        <div className="space-y-4">
          {MODULOS.map((modulo) => {
            const estaActivo = configuraciones[modulo.clave] !== false;
            return (
              <div
                key={modulo.clave}
                className={`p-4 rounded-lg border-2 transition-all ${
                  estaActivo ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{modulo.icon}</span>
                    <span className="font-semibold text-brand-dark">{modulo.nombre}</span>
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
