import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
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
  formatDate
}) {
  if (user.tipo !== 'admin') {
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
        <AsistenciaCard onStartScan={onShowQRScanner} />

        <Card
          title="Clientes"
          headerActions={
            <Button
              onClick={onToggleRegisterForm}
              variant={showRegisterForm ? 'danger' : 'primary'}
            >
              {showRegisterForm ? 'Cancelar' : '+ Nuevo Cliente'}
            </Button>
          }
          className="w-full"
        >
          {showRegisterForm && !editingCliente && (
            <RegisterCliente onSuccess={onClienteRegistered} />
          )}

          {editingCliente && (
            <div className="bg-brand-light rounded-lg p-6 mb-6 border border-brand-light">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-brand-dark">Editar Cliente</h3>
                <Button onClick={onCancelEdit} variant="danger">
                  Cancelar
                </Button>
              </div>
              <RegisterCliente 
                cliente={editingCliente} 
                onSuccess={onUpdateCliente}
                isEdit={true}
              />
            </div>
          )}

          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-brand-dark">
                Lista de Clientes ({clientes.length})
              </h3>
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
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden lg:table-cell">
                        Fecha Inicio
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden lg:table-cell">
                        Fecha Fin
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Tipo Pago
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden sm:table-cell">
                        Estado
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.map((cliente) => {
                      const membresiaActiva = cliente.membresias && cliente.membresias.length > 0 ? cliente.membresias[0] : null;
                      
                      return (
                        <tr key={cliente.id} className="bg-white border-b border-gray-200">
                          <th scope="row" className="px-6 py-4 font-medium text-brand-dark whitespace-nowrap">
                            {cliente.nombre} {cliente.apellido}
                            <div className="md:hidden text-xs text-brand-medium mt-1 font-normal">
                              {cliente.cedula && `Cédula: ${cliente.cedula}`}
                              {cliente.email && ` • ${cliente.email}`}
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
                            {membresiaActiva ? (
                              <div className="flex flex-col">
                                <Badge variant="info" className="mb-1">
                                  {membresiaActiva.tipo}
                                </Badge>
                                <span className="text-xs text-brand-medium">
                                  ${membresiaActiva.precio}
                                </span>
                              </div>
                            ) : (
                              <span className="text-brand-light">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 hidden lg:table-cell">
                            {formatDate(cliente.fechaInicio)}
                          </td>
                          <td className="px-6 py-4 hidden lg:table-cell">
                            {formatDate(cliente.fechaFin)}
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            {cliente.tipoPago ? (
                              <Badge variant="indigo">{cliente.tipoPago}</Badge>
                            ) : (
                              <span className="text-brand-light">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 hidden sm:table-cell">
                            <Badge variant={cliente.activo ? 'success' : 'danger'}>
                              {cliente.activo ? 'Activo' : 'Inactivo'}
                            </Badge>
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
                                onClick={() => onEditCliente(cliente)}
                                variant="info"
                                size="sm"
                                className="text-xs"
                              >
                                Editar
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
                    })}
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
