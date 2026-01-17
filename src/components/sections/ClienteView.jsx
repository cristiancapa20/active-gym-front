import React, { useState } from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import { QRCodeSVG } from 'qrcode.react';

function ClienteView({ clienteData, user, formatDate, windowWidth }) {
    const [selectedQR, setSelectedQR] = useState(null);

    if (!clienteData) {
        return (
            <div className="space-y-6">
                <Card title="Cargando...">
                    <p className="text-brand-medium">Cargando información...</p>
                </Card>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6 w-full">
                {/* QR Cards */}
                {clienteData.qrs && clienteData.qrs.length > 0 ? (
                    <Card title="Mi QR de Acceso" >
                        <div className="gap-4 w-full">
                            {clienteData.qrs.map((qr) => (
                                <div
                                    key={qr.id}
                                    onClick={() => setSelectedQR(qr)}
                                    className="bg-white p-4 sm:p-6 cursor-pointer transition-all duration-200 w-full"
                                >
                                    <div className="flex flex-col items-center space-y-3">
                                        <div className="w-20 h-20 md:w-24 md:h-24 bg-brand-sidebar rounded-lg flex items-center justify-center shadow-lg">
                                            <svg className="w-12 h-12 md:w-16 md:h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm0 4h3v2h-3v-2zm-4-4h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 0h2v2h-2v-2z" />
                                            </svg>
                                        </div>
                                        <div className="text-center w-full">
                                            <p className="text-xs sm:text-sm font-mono font-bold text-brand-dark mb-2 break-all">
                                                {qr.codigo}
                                            </p>
                                            <div className="flex items-center justify-center space-x-2">
                                                <Badge variant={qr.activo ? 'success' : 'danger'}>
                                                    {qr.activo ? 'Activo' : 'Inactivo'}
                                                </Badge>
                                            </div>
                                            {qr.fechaExpiracion && (
                                                <p className="text-xs text-brand-medium mt-2">
                                                    Expira: {formatDate(qr.fechaExpiracion)}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-brand-medium text-center mt-4">
                            Haz clic en una tarjeta para ver el QR en tamaño completo
                        </p>
                    </Card>
                ) : (
                    <Card title="Mi QR de Acceso">
                        <div className="text-center py-8">
                            <p className="text-brand-medium mb-2">No tienes un código QR asignado</p>
                            <p className="text-sm text-brand-light">Contacta al administrador para obtener tu código QR</p>
                        </div>
                    </Card>
                )}

                {/* Información Personal */}
                <Card title="Mi Información">
                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-gray-200">
                            <span className="font-medium text-brand-medium">Nombre:</span>
                            <span className="text-brand-dark">{user?.nombre || clienteData?.nombre} {user?.apellido || clienteData?.apellido}</span>
                        </div>
                        {(user?.email || clienteData?.email) && (
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-brand-medium">Email:</span>
                                <span className="text-brand-dark">{user?.email || clienteData?.email}</span>
                            </div>
                        )}
                        {(user?.cedula || clienteData?.cedula) && (
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-brand-medium">Cédula:</span>
                                <span className="text-brand-dark">{user?.cedula || clienteData?.cedula}</span>
                            </div>
                        )}
                        {clienteData.peso && (
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-brand-medium">Peso:</span>
                                <span className="text-brand-dark">{clienteData.peso} kg</span>
                            </div>
                        )}
                        {clienteData.telefono && (
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-brand-medium">Teléfono:</span>
                                <span className="text-brand-dark">{clienteData.telefono}</span>
                            </div>
                        )}
                    </div>
                </Card>

                {/* Membresías */}
                {clienteData.membresias && clienteData.membresias.length > 0 && (
                    <Card title="Mis Membresías">
                        <div className="space-y-4">
                            {clienteData.membresias.map((membresia) => (
                                <div key={membresia.id} className="bg-brand-light rounded-lg p-4 border border-brand-light">
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center space-x-3">
                                            <Badge variant="info">{membresia.tipo}</Badge>
                                            <Badge variant={membresia.activa ? 'success' : 'danger'}>
                                                {membresia.activa ? 'Activa' : 'Inactiva'}
                                            </Badge>
                                        </div>
                                        <span className="text-lg font-semibold text-brand-dark">${membresia.precio}</span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 text-sm">
                                        <div>
                                            <span className="text-brand-medium">Inicio:</span>
                                            <span className="ml-2 font-semibold text-brand-dark">{formatDate(membresia.fechaInicio)}</span>
                                        </div>
                                        {membresia.fechaFin && (
                                            <div>
                                                <span className="text-brand-medium">Fin:</span>
                                                <span className="ml-2 font-semibold text-brand-dark">{formatDate(membresia.fechaFin)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}
            </div>

            {/* Modal para mostrar QR completo */}
            {selectedQR && (
                <Modal
                    isOpen={!!selectedQR}
                    onClose={() => setSelectedQR(null)}
                    title="Código QR de Acceso"
                    size="sm"
                >
                    <div className="flex flex-col items-center space-y-6">
                        <div className="bg-brand-light border-2 border-brand-light rounded-lg p-6 w-full max-w-sm">
                            <div className="text-center">
                                <div className="mb-4">
                                    <span className="text-xs text-brand-medium uppercase tracking-wider">Código QR</span>
                                </div>
                                <div className="bg-white rounded-lg p-4 mb-4 flex justify-center">
                                    <QRCodeSVG value={selectedQR.codigo} size={windowWidth < 640 ? 200 : 250} />
                                </div>
                                <div className="mb-4">
                                    <p className="text-sm font-mono font-bold text-brand-dark break-all">{selectedQR.codigo}</p>
                                </div>
                                <div className="flex items-center justify-center space-x-4 text-sm">
                                    <Badge variant={selectedQR.activo ? 'success' : 'danger'}>
                                        {selectedQR.activo ? '✓ Activo' : '✗ Inactivo'}
                                    </Badge>
                                    {selectedQR.fechaExpiracion && (
                                        <span className="text-brand-medium">
                                            Expira: {formatDate(selectedQR.fechaExpiracion)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-brand-medium">
                                Muestra este código al ingresar al gimnasio
                            </p>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}

export default ClienteView;
