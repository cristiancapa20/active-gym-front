import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import InputField from '../ui/InputField';
import Modal from '../ui/Modal';
import RegisterCliente from '../RegisterCliente';
import AsistenciaCard from './AsistenciaCard';

function ClientesSection({
  user,
  clientes,
  showRegisterForm,
  editingCliente,
  onToggleRegisterForm,
  onClienteRegistered,
  onCancelEdit,
  onUpdateCliente,
  onViewCliente,
  onEditCliente,
  onDeleteCliente,
  onShowQRScanner,
  formatDate,
  moduloQR = true
}) {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar clientes basado en el término de búsqueda
  const filteredClientes = useMemo(() => {
    if (!searchTerm.trim()) {
      return clientes;
    }

    const term = searchTerm.toLowerCase().trim();
    return clientes.filter(cliente => {
      const nombreCompleto = `${cliente.nombre} ${cliente.apellido}`.toLowerCase();
      const cedula = cliente.cedula ? cliente.cedula.toLowerCase() : '';
      const email = cliente.email ? cliente.email.toLowerCase() : '';
      
      return nombreCompleto.includes(term) || 
             cedula.includes(term) || 
             email.includes(term);
    });
  }, [clientes, searchTerm]);

  // Solo admin y entrenador pueden acceder
  if (user.tipo !== 'admin' && user.tipo !== 'entrenador') {
    return (
      <Card title="Acceso Restringido">
        <p className="text-brand-medium">No tienes permisos para acceder a esta sección.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <div className="w-full">
        <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4 sm:mb-6">Gestión de Clientes</h2>
        
        {/* Tarjeta de Registro de Asistencia */}
        {moduloQR && <AsistenciaCard onStartScan={onShowQRScanner} />}

        <Card
          title="Clientes"
          headerActions={
            <Button
              onClick={onToggleRegisterForm}
              variant="primary"
            >
              + Nuevo Cliente
            </Button>
          }
          className="w-full"
        >
          {/* Modal para registrar cliente */}
          <Modal
            isOpen={showRegisterForm && !editingCliente}
            onClose={onToggleRegisterForm}
            title="Registrar Nuevo Cliente"
            size="lg"
          >
            <RegisterCliente 
              onSuccess={(data) => {
                onClienteRegistered(data);
                onToggleRegisterForm(); // Cerrar el modal después de registrar exitosamente
              }}
            />
          </Modal>

          {/* Modal para editar cliente */}
          <Modal
            isOpen={!!editingCliente}
            onClose={onCancelEdit}
            title={`Editar Cliente: ${editingCliente ? `${editingCliente.nombre} ${editingCliente.apellido}` : ''}`}
            size="lg"
          >
            <RegisterCliente 
              cliente={editingCliente} 
              onSuccess={(data) => {
                onUpdateCliente(data);
                onCancelEdit(); // Cerrar el modal después de actualizar exitosamente
              }}
              isEdit={true}
            />
          </Modal>

          <div className="mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h3 className="text-lg font-medium text-brand-dark">
                Lista de Clientes ({filteredClientes.length}{searchTerm ? ` de ${clientes.length}` : ''})
              </h3>
              <div className="w-full sm:w-auto sm:min-w-[300px]">
                <InputField
                  id="search"
                  name="search"
                  placeholder="Buscar por nombre, cédula o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
            {clientes.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-brand-medium text-lg">No hay clientes registrados</p>
                <p className="text-brand-light text-sm mt-2">Haz clic en "Registrar Cliente" para comenzar</p>
              </div>
            ) : (
              <div className="relative overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full text-sm text-left text-brand-dark">
                  <thead className="bg-brand-sidebar border-b border-gray-200">
                    <tr>
                      <th scope="col" className="px-6 py-3 font-medium text-white">
                        Nombre
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Cédula
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden lg:table-cell">
                        Email
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden lg:table-cell">
                        Teléfono
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden sm:table-cell">
                        Peso
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Membresía
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Fecha Vencimiento
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Estado Membresía
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClientes.length === 0 && searchTerm ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center">
                          <p className="text-brand-medium">No se encontraron clientes que coincidan con "{searchTerm}"</p>
                        </td>
                      </tr>
                    ) : (
                      filteredClientes.map((cliente) => {
                        // Obtener membresía activa (estado 'activa' y fechaFin >= hoy)
                        const membresiaActiva = cliente.membresias && cliente.membresias.length > 0 
                          ? cliente.membresias.find(m => m.estado === 'activa' && new Date(m.fechaFin) >= new Date()) 
                          : null;
                        
                        // Si no hay activa, obtener la más reciente
                        const membresiaReciente = membresiaActiva || 
                          (cliente.membresias && cliente.membresias.length > 0 
                            ? cliente.membresias.sort((a, b) => new Date(b.fechaFin) - new Date(a.fechaFin))[0]
                            : null);
                        
                        return (
                          <tr key={cliente.id} className="bg-white border-b border-gray-200">
                            <th scope="row" className="px-6 py-4 font-medium text-brand-dark whitespace-nowrap">
                              {cliente.nombre} {cliente.apellido}
                              <div className="md:hidden text-xs text-brand-medium mt-2 space-y-2 font-normal">
                                {cliente.cedula && <div>Cédula: {cliente.cedula}</div>}
                                {cliente.email && <div>Email: {cliente.email}</div>}
                                <div>
                                  <Badge variant={cliente.activo ? 'success' : 'danger'} className="text-xs">
                                    {cliente.activo ? 'Activo' : 'Inactivo'}
                                  </Badge>
                                </div>
                                {membresiaReciente && (
                                  <div className="text-xs space-y-1">
                                    <div>Vence: {formatDate(membresiaReciente.fechaFin)}</div>
                                    <div>
                                      <Badge 
                                        variant={
                                          membresiaReciente.estado === 'activa' ? 'success' : 
                                          membresiaReciente.estado === 'vencida' ? 'danger' : 
                                          'secondary'
                                        } 
                                        className="text-xs"
                                      >
                                        {membresiaReciente.estado === 'activa' ? 'Activa' : 
                                         membresiaReciente.estado === 'vencida' ? 'Vencida' : 
                                         'Cancelada'}
                                      </Badge>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </th>
                            <td className="px-6 py-4 hidden md:table-cell">
                              {cliente.cedula || '-'}
                            </td>
                            <td className="px-6 py-4 hidden lg:table-cell">
                              {cliente.email || '-'}
                            </td>
                            <td className="px-6 py-4 hidden lg:table-cell">
                              {cliente.telefono || '-'}
                            </td>
                            <td className="px-6 py-4 hidden sm:table-cell">
                              {cliente.peso ? `${cliente.peso} kg` : '-'}
                            </td>
                            
                            <td className="px-6 py-4 hidden md:table-cell">
                              {membresiaReciente ? (
                                <div className="flex flex-col">
                                  <Badge variant="info" className="mb-1">
                                    {membresiaReciente.tipo}
                                  </Badge>
                                  <span className="text-xs text-brand-medium">
                                    ${membresiaReciente.precio}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-brand-light">-</span>
                              )}
                            </td>
                            <td className="px-6 py-4 hidden md:table-cell">
                              {membresiaReciente ? formatDate(membresiaReciente.fechaFin) : '-'}
                            </td>
                            <td className="px-6 py-4 hidden md:table-cell">
                              {membresiaReciente ? (
                                <Badge 
                                  variant={
                                    membresiaReciente.estado === 'activa' ? 'success' : 
                                    membresiaReciente.estado === 'vencida' ? 'danger' : 
                                    'secondary'
                                  }
                                >
                                  {membresiaReciente.estado === 'activa' ? 'Activa' : 
                                   membresiaReciente.estado === 'vencida' ? 'Vencida' : 
                                   'Cancelada'}
                                </Badge>
                              ) : (
                                <span className="text-brand-light">Sin membresía</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                                <Button
                                  onClick={() => onViewCliente(cliente)}
                                  variant="success"
                                  size="sm"
                                  className="text-xs"
                                >
                                  Ver
                                </Button>
                                <Button
                                  onClick={() => onDeleteCliente(cliente.id, `${cliente.nombre} ${cliente.apellido}`)}
                                  variant="danger"
                                  size="sm"
                                  className="text-xs"
                                >
                                  Eliminar
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ClientesSection;
