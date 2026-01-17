import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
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
      footer={
        <Button onClick={onClose} variant="secondary">
          Cerrar
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Información Personal */}
        <div className="bg-brand-light rounded-lg p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-brand-dark mb-3 sm:mb-4">Información Personal</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-brand-medium">Nombre:</span>
              <p className="text-brand-dark">{cliente.nombre} {cliente.apellido}</p>
            </div>
            {cliente.cedula && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Cédula:</span>
                <p className="text-brand-dark">{cliente.cedula}</p>
              </div>
            )}
            {cliente.email && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Email:</span>
                <p className="text-brand-dark">{cliente.email}</p>
              </div>
            )}
            {cliente.telefono && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Teléfono:</span>
                <p className="text-brand-dark">{cliente.telefono}</p>
              </div>
            )}
            {cliente.peso && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Peso:</span>
                <p className="text-brand-dark">{cliente.peso} kg</p>
              </div>
            )}
            {cliente.tipoPago && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Tipo de Pago:</span>
                <p className="text-brand-dark">
                  <Badge variant="indigo">{cliente.tipoPago}</Badge>
                </p>
              </div>
            )}
            <div>
              <span className="text-sm font-medium text-brand-medium">Estado:</span>
              <p className="text-brand-dark">
                <Badge variant={cliente.activo ? 'success' : 'danger'}>
                  {cliente.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              </p>
            </div>
            {cliente.fechaInicio && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Fecha Inicio:</span>
                <p className="text-brand-dark">{formatDate(cliente.fechaInicio)}</p>
              </div>
            )}
            {cliente.fechaFin && (
              <div>
                <span className="text-sm font-medium text-brand-medium">Fecha Fin:</span>
                <p className="text-brand-dark">{formatDate(cliente.fechaFin)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Membresías */}
        {cliente.membresias && cliente.membresias.length > 0 && (
          <div className="bg-brand-light rounded-lg p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-brand-dark mb-3 sm:mb-4">Membresías</h3>
            <div className="space-y-3">
              {cliente.membresias.map((membresia) => (
                <div key={membresia.id} className="bg-white rounded-lg p-4 border border-brand-light">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-3">
                      <Badge variant="info">{membresia.tipo}</Badge>
                      <Badge variant={membresia.activa ? 'success' : 'danger'}>
                        {membresia.activa ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </div>
                    <span className="text-sm font-semibold text-brand-dark">${membresia.precio}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-3">
                    <div>
                      <span className="text-brand-medium">Inicio:</span>
                      <span className="ml-2 text-brand-dark">{formatDate(membresia.fechaInicio)}</span>
                    </div>
                    {membresia.fechaFin && (
                      <div>
                        <span className="text-brand-medium">Fin:</span>
                        <span className="ml-2 text-brand-dark">{formatDate(membresia.fechaFin)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Códigos QR */}
        {cliente.qrs && cliente.qrs.length > 0 && (
          <div className="bg-brand-light rounded-lg p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-brand-dark mb-3 sm:mb-4">Códigos QR</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {cliente.qrs.map((qr) => (
                <div key={qr.id} className="bg-white rounded-lg p-4 border border-brand-light">
                  <div className="flex flex-col items-center">
                    <div className="bg-brand-light border-2 border-brand-light rounded-lg p-2 sm:p-3 mb-2">
                      <QRCodeSVG value={qr.codigo} size={windowWidth < 640 ? 100 : 120} />
                    </div>
                    <p className="text-xs font-mono font-bold text-brand-dark mb-2">{qr.codigo}</p>
                    <div className="flex items-center space-x-2">
                      <Badge variant={qr.activo ? 'success' : 'danger'}>
                        {qr.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                      {qr.fechaExpiracion && (
                        <span className="text-xs text-brand-medium">
                          Expira: {formatDate(qr.fechaExpiracion)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Registros de Asistencia */}
        <div className="bg-brand-light rounded-lg p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-brand-dark mb-3 sm:mb-4">
            Registros de Asistencia ({asistencias.length})
          </h3>
          {loadingAsistencias ? (
            <p className="text-brand-medium text-center py-4">Cargando asistencias...</p>
          ) : asistencias.length === 0 ? (
            <p className="text-brand-medium text-center py-4">No hay registros de asistencia</p>
          ) : (
            <div className="relative overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
              <table className="w-full text-sm text-left text-brand-dark">
                <thead className="bg-brand-sidebar border-b border-gray-200">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-medium text-white">
                      Fecha Entrada
                    </th>
                    <th scope="col" className="px-6 py-3 font-medium text-white">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {asistencias.map((asistencia) => (
                    <tr key={asistencia.id} className="bg-white border-b border-gray-200">
                      <th scope="row" className="px-6 py-4 font-medium text-brand-dark whitespace-nowrap">
                        {formatDateTime(asistencia.fechaEntrada)}
                      </th>
                      <td className="px-6 py-4">
                        {asistencia.fechaSalida ? (
                          <Badge variant="default">Completada</Badge>
                        ) : (
                          <Badge variant="success">En el gimnasio</Badge>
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
    </Modal>
  );
}

export default ClienteDetailModal;
