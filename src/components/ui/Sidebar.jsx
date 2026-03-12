import React from 'react';
import Button from './Button';

function Sidebar({ activeSection, onSectionChange, isOpen, onClose, userType, userRol, onLogout, configuraciones = {}, gymName }) {
  const allMenuItems = [
    { id: 'inicio', label: 'Inicio', icon: '🏠', modulo: null }, // Siempre visible
    { id: 'clientes', label: 'Clientes', icon: '👥', modulo: null }, // Siempre visible
    { id: 'entrenadores', label: 'Entrenadores', icon: '💪', modulo: 'modulo_entrenadores' },
    { id: 'notificaciones', label: 'Notificaciones', icon: '🔔', modulo: 'modulo_notificaciones' }
  ];

  // Filtrar items del menú según el tipo de usuario y módulos activos
  // Los entrenadores no pueden ver el tab de entrenadores
  // Si un módulo está desactivado, no se muestra en el menú
  let menuItems = allMenuItems.filter(item => {
    // Si el item tiene un módulo asociado, verificar si está activo
    if (item.modulo) {
      // Si el módulo está explícitamente en false, ocultarlo
      if (configuraciones[item.modulo] === false) {
        return false;
      }
    }
    
    // Los entrenadores no pueden ver el tab de entrenadores
    if (userType === 'entrenador' && item.id === 'entrenadores') {
      return false;
    }
    
    return true;
  });

  const handleItemClick = (itemId) => {
    onSectionChange(itemId);
    // Cerrar sidebar en móviles al hacer clic
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {/* Overlay para móviles */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed
        w-64 bg-brand-sidebar shadow-lg min-h-screen z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 md:p-6 border-b border-brand-dark">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-brand-accent rounded flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {(gymName || 'Xusne').split(' ').map(w => w.charAt(0).toUpperCase()).join('')}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white truncate max-w-[140px]">
                {gymName || 'Xusne'}
              </h2>
            </div>
            {/* Botón cerrar solo en móviles */}
            <button
              onClick={onClose}
              className="md:hidden text-white hover:text-gray-300 text-2xl"
            >
              ×
            </button>
          </div>
        </div>
        
        <nav className="p-4 flex flex-col h-[calc(100vh-80px)]">
          <ul className="space-y-1 flex-1">
            {menuItems.map((item) => (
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
          
          {/* Botón de cerrar sesión solo en móviles */}
          {onLogout && (
            <div className="pt-4 border-t border-brand-dark md:hidden">
              <Button
                onClick={onLogout}
                variant="danger"
                size="sm"
                className="w-full text-xs"
              >
                Cerrar Sesión
              </Button>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
