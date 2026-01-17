import React from 'react';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';
import { QRCodeSVG } from 'qrcode.react';

function ClienteDetailModal({
  cliente,
  isOpen,
  onClose,
  asistencias,
  loadingAsistencias,
  windowWidth,
  formatDate,
  formatDateTime
}) {
  if (!cliente) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Detalles del Cliente: ${cliente.nombre} ${cliente.apellido}`}
      size="lg"
    >
      <div className="space-y-4">
        {/* Información Personal */}
        <div>
          <h3 className="text-base font-bold text-brand-dark mb-3">Información Personal</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <span className="text-xs font-bold text-brand-medium block mb-1">Nombre</span>
              <p className="text-sm text-brand-dark">{cliente.nombre} {cliente.apellido}</p>
            </div>
            {cliente.cedula && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Cédula</span>
                <p className="text-sm text-brand-dark">{cliente.cedula}</p>
              </div>
            )}
            {cliente.email && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Email</span>
                <p className="text-sm text-brand-dark break-all">{cliente.email}</p>
              </div>
            )}
            {cliente.telefono && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Teléfono</span>
                <p className="text-sm text-brand-dark">{cliente.telefono}</p>
              </div>
            )}
            {cliente.peso && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Peso</span>
                <p className="text-sm text-brand-dark">{cliente.peso} kg</p>
              </div>
            )}
            {cliente.tipoPago && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Tipo Pago</span>
                <Badge variant="indigo" className="text-xs">{cliente.tipoPago}</Badge>
              </div>
            )}
            <div>
              <span className="text-xs font-bold text-brand-medium block mb-1">Estado</span>
              <Badge variant={cliente.activo ? 'success' : 'danger'} className="text-xs">
                {cliente.activo ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
            {cliente.fechaInicio && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Fecha Inicio</span>
                <p className="text-sm text-brand-dark">{formatDate(cliente.fechaInicio)}</p>
              </div>
            )}
            {cliente.fechaFin && (
              <div>
                <span className="text-xs font-bold text-brand-medium block mb-1">Fecha Fin</span>
                <p className="text-sm text-brand-dark">{formatDate(cliente.fechaFin)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Membresías */}
        {cliente.membresias && cliente.membresias.length > 0 && (
          <div>
            <h3 className="text-base font-bold text-brand-dark mb-3">Membresías</h3>
            <div className="space-y-2">
              {cliente.membresias.map((membresia) => (
                <div key={membresia.id} className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="info" className="text-xs">{membresia.tipo}</Badge>
                      <Badge variant={membresia.activa ? 'success' : 'danger'} className="text-xs">
                        {membresia.activa ? 'Activa' : 'Inactiva'}
                      </Badge>
                      <span className="text-sm font-bold text-brand-dark">${membresia.precio}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-brand-medium">
                    <span>Inicio: <span className="text-brand-dark">{formatDate(membresia.fechaInicio)}</span></span>
                    {membresia.fechaFin && (
                      <span>Fin: <span className="text-brand-dark">{formatDate(membresia.fechaFin)}</span></span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Códigos QR y Registros de Asistencia - Lado a lado en pantallas grandes */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Códigos QR - 25% en pantallas grandes, 100% en pequeñas */}
          {cliente.qrs && cliente.qrs.length > 0 && (
            <div className="lg:col-span-1">
              <h3 className="text-base font-bold text-brand-dark mb-3">Códigos QR</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {cliente.qrs.map((qr) => (
                  <div key={qr.id} className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex flex-col items-center">
                      <div className="bg-white border border-brand-medium rounded p-2 mb-2">
                        <QRCodeSVG value={qr.codigo} size={windowWidth < 640 ? 80 : 100} />
                      </div>
                      <p className="text-xs font-mono font-bold text-brand-dark mb-1 break-all text-center">{qr.codigo}</p>
                      <div className="flex flex-col items-center gap-1 w-full">
                        <Badge variant={qr.activo ? 'success' : 'danger'} className="text-xs">
                          {qr.activo ? 'Activo' : 'Inactivo'}
                        </Badge>
                        {qr.fechaExpiracion && (
                          <span className="text-xs text-brand-medium text-center">
                            {formatDate(qr.fechaExpiracion)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Registros de Asistencia - 75% en pantallas grandes, 100% en pequeñas */}
          <div className="lg:col-span-3">
            <h3 className="text-base font-bold text-brand-dark mb-3">
              Registros de Asistencia <span className="text-sm font-normal text-brand-medium">({asistencias.length})</span>
            </h3>
            {loadingAsistencias ? (
              <div className="text-center py-4">
                <p className="text-sm text-brand-medium">Cargando asistencias...</p>
              </div>
            ) : asistencias.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-brand-medium">No hay registros de asistencia</p>
              </div>
            ) : (
              <div className="relative overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full text-sm text-left text-brand-dark">
                  <thead className="bg-brand-sidebar border-b border-gray-200">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium text-white text-xs">
                        Fecha Entrada
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium text-white text-xs">
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {asistencias.map((asistencia) => (
                      <tr key={asistencia.id} className="bg-white border-b border-gray-200 hover:bg-gray-50 transition-colors">
                        <th scope="row" className="px-4 py-2 font-medium text-brand-dark whitespace-nowrap text-xs">
                          {formatDateTime(asistencia.fechaEntrada)}
                        </th>
                        <td className="px-4 py-2">
                          {asistencia.fechaSalida ? (
                            <Badge variant="default" className="text-xs">Completada</Badge>
                          ) : (
                            <Badge variant="success" className="text-xs">En el gimnasio</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ClienteDetailModal;
