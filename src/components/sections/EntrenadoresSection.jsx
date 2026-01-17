import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import InputField from '../ui/InputField';
import Modal from '../ui/Modal';
import RegisterEntrenador from '../RegisterEntrenador';

function EntrenadoresSection({
  user,
  entrenadores,
  showRegisterForm,
  editingEntrenador,
  onToggleRegisterForm,
  onEntrenadorRegistered,
  onCancelEdit,
  onUpdateEntrenador,
  onEditEntrenador,
  onDeleteEntrenador
}) {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar entrenadores basado en el término de búsqueda
  const filteredEntrenadores = useMemo(() => {
    if (!searchTerm.trim()) {
      return entrenadores;
    }

    const term = searchTerm.toLowerCase().trim();
    return entrenadores.filter(entrenador => {
      const nombreCompleto = `${entrenador.nombre} ${entrenador.apellido}`.toLowerCase();
      const cedula = entrenador.cedula ? entrenador.cedula.toLowerCase() : '';
      const email = entrenador.email ? entrenador.email.toLowerCase() : '';
      const especialidad = entrenador.especialidad ? entrenador.especialidad.toLowerCase() : '';
      
      return nombreCompleto.includes(term) || 
             cedula.includes(term) || 
             email.includes(term) ||
             especialidad.includes(term);
    });
  }, [entrenadores, searchTerm]);

  // Solo admin puede agregar entrenadores, pero entrenadores pueden ver la lista
  const canAddEntrenador = user.tipo === 'admin';

  return (
    <div className="space-y-6 w-full">
      <div className="w-full">
        <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4 sm:mb-6">Gestión de Entrenadores</h2>

        <Card
          headerActions={
            canAddEntrenador && (
              <Button
                onClick={onToggleRegisterForm}
                variant="primary"
              >
                + Nuevo Entrenador
              </Button>
            )
          }
          className="w-full"
        >
          {/* Modal para registrar entrenador */}
          <Modal
            isOpen={showRegisterForm && !editingEntrenador}
            onClose={onToggleRegisterForm}
            title="Registrar Nuevo Entrenador"
            size="lg"
          >
            <RegisterEntrenador 
              onSuccess={(data) => {
                onEntrenadorRegistered(data);
                onToggleRegisterForm();
              }}
            />
          </Modal>

          {/* Modal para editar entrenador */}
          <Modal
            isOpen={!!editingEntrenador}
            onClose={onCancelEdit}
            title={`Editar Entrenador: ${editingEntrenador ? `${editingEntrenador.nombre} ${editingEntrenador.apellido}` : ''}`}
            size="lg"
          >
            <RegisterEntrenador 
              entrenador={editingEntrenador} 
              onSuccess={(data) => {
                onUpdateEntrenador(data);
                onCancelEdit();
              }}
              isEdit={true}
            />
          </Modal>

          <div className="mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h3 className="text-lg font-medium text-brand-dark">
                Lista de Entrenadores ({filteredEntrenadores.length}{searchTerm ? ` de ${entrenadores.length}` : ''})
              </h3>
              <div className="w-full sm:w-auto sm:min-w-[300px]">
                <InputField
                  id="search"
                  name="search"
                  placeholder="Buscar por nombre, cédula, email o especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
            {entrenadores.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-brand-medium text-lg">No hay entrenadores registrados</p>
                {canAddEntrenador && (
                  <p className="text-brand-light text-sm mt-2">Haz clic en "Registrar Entrenador" para comenzar</p>
                )}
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
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Especialidad
                      </th>
                      <th scope="col" className="px-6 py-3 font-medium text-white hidden md:table-cell">
                        Estado
                      </th>
                      {canAddEntrenador && (
                        <th scope="col" className="px-6 py-3 font-medium text-white">
                          Acciones
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntrenadores.length === 0 && searchTerm ? (
                      <tr>
                        <td colSpan={canAddEntrenador ? 7 : 6} className="px-6 py-8 text-center">
                          <p className="text-brand-medium">No se encontraron entrenadores que coincidan con "{searchTerm}"</p>
                        </td>
                      </tr>
                    ) : (
                      filteredEntrenadores.map((entrenador) => {
                        return (
                          <tr key={entrenador.id} className="bg-white border-b border-gray-200">
                            <th scope="row" className="px-6 py-4 font-medium text-brand-dark whitespace-nowrap">
                              {entrenador.nombre} {entrenador.apellido}
                              <div className="md:hidden text-xs text-brand-medium mt-2 space-y-2 font-normal">
                                {entrenador.cedula && <div>Cédula: {entrenador.cedula}</div>}
                                {entrenador.email && <div>Email: {entrenador.email}</div>}
                                {entrenador.especialidad && <div>Especialidad: {entrenador.especialidad}</div>}
                                <div>
                                  <Badge variant={entrenador.activo ? 'success' : 'danger'} className="text-xs">
                                    {entrenador.activo ? 'Activo' : 'Inactivo'}
                                  </Badge>
                                </div>
                              </div>
                            </th>
                            <td className="px-6 py-4 hidden md:table-cell">
                              {entrenador.cedula || '-'}
                            </td>
                            <td className="px-6 py-4 hidden lg:table-cell">
                              {entrenador.email || '-'}
                            </td>
                            <td className="px-6 py-4 hidden lg:table-cell">
                              {entrenador.telefono || '-'}
                            </td>
                            <td className="px-6 py-4 hidden md:table-cell">
                              {entrenador.especialidad ? (
                                <Badge variant="info">{entrenador.especialidad}</Badge>
                              ) : (
                                <span className="text-brand-light">-</span>
                              )}
                            </td>
                            <td className="px-6 py-4 hidden md:table-cell">
                              <Badge variant={entrenador.activo ? 'success' : 'danger'}>
                                {entrenador.activo ? 'Activo' : 'Inactivo'}
                              </Badge>
                            </td>
                            {canAddEntrenador && (
                              <td className="px-6 py-4">
                                <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                                  <Button
                                    onClick={() => onEditEntrenador(entrenador)}
                                    variant="info"
                                    size="sm"
                                    className="text-xs"
                                  >
                                    Editar
                                  </Button>
                                  <Button
                                    onClick={() => onDeleteEntrenador(entrenador.id, `${entrenador.nombre} ${entrenador.apellido}`)}
                                    variant="danger"
                                    size="sm"
                                    className="text-xs"
                                  >
                                    Eliminar
                                  </Button>
                                </div>
                              </td>
                            )}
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

export default EntrenadoresSection;
