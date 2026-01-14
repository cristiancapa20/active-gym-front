import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { qrService, asistenciaService } from '../services/api';

function QRScanner({ onScanSuccess, onClose }) {
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const html5QrCodeRef = useRef(null);
    const scannerRef = useRef(null);

    useEffect(() => {
        return () => {
            // Limpiar el escáner al desmontar
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().catch(() => { });
            }
        };
    }, []);

    const startScanning = async () => {
        try {
          setError('');
          setSuccess('');
      
          const html5QrCode = new Html5Qrcode("qr-reader");
          html5QrCodeRef.current = html5QrCode;
      
          const devices = await Html5Qrcode.getCameras();
          if (!devices.length) {
            setError("No se encontraron cámaras");
            return;
          }
      
          await html5QrCode.start(
            devices[devices.length - 1].id,
            { fps: 10, qrbox: 250 },
            async (decodedText) => {
              await handleQRScanned(decodedText);
            }
          );
      
          setScanning(true);
        } catch (err) {
          console.error(err);
          setError("No se pudo iniciar la cámara");
        }
      };
      

    const stopScanning = async () => {
        try {
            if (html5QrCodeRef.current?.isScanning) {
                await html5QrCodeRef.current.stop();
            }

            setScanning(false);
        } catch (err) {
            console.error('Error al detener escáner:', err);
        }
    };

    const handleQRScanned = async (codigo) => {
        try {
            // Detener el escáner temporalmente
            await stopScanning();

            // Validar el código QR
            const validationResponse = await qrService.validar(codigo);

            if (validationResponse.success) {
                const { qr, cliente } = validationResponse.data;

                // Registrar la asistencia
                const asistenciaResponse = await asistenciaService.create({
                    clienteId: cliente.id,
                    qrId: qr.id,
                    fechaEntrada: new Date().toISOString()
                });

                if (asistenciaResponse.success) {
                    // Mostrar alert de éxito
                    alert(`✓ Asistencia registrada: ${cliente.nombre} ${cliente.apellido}`);

                    // Llamar callback si existe
                    if (onScanSuccess) {
                        onScanSuccess(cliente, asistenciaResponse.data);
                    }

                    // Detener el escáner y mantenerlo detenido
                    // El usuario puede iniciarlo de nuevo si quiere escanear otro QR
                    await stopScanning();
                } else {
                    setError(asistenciaResponse.message || 'Error al registrar asistencia');
                    // En caso de error, permitir reintentar
                    setTimeout(() => {
                        setError('');
                        // No reiniciar automáticamente, dejar que el usuario decida
                    }, 3000);
                }
            } else {
                setError(validationResponse.message || 'Código QR inválido');
                // En caso de error, permitir reintentar
                setTimeout(() => {
                    setError('');
                    // No reiniciar automáticamente, dejar que el usuario decida
                }, 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error al procesar código QR');
            // En caso de error, permitir reintentar
            setTimeout(() => {
                setError('');
                // No reiniciar automáticamente, dejar que el usuario decida
            }, 3000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">Escanear Código QR</h2>
                    <button
                        onClick={() => {
                            stopScanning();
                            if (onClose) onClose();
                        }}
                        className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                        ×
                    </button>
                </div>

                {error && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                        {success}
                    </div>
                )}

                <div className="mb-4">
                    <div
                        id="qr-reader"
                        ref={scannerRef}
                        className="w-full"
                        style={{ minHeight: '300px' }}
                    />

                </div>

                <div className="flex space-x-3">
                    {!scanning ? (
                        <button
                            onClick={startScanning}
                            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            Iniciar Escáner
                        </button>
                    ) : (
                        <button
                            onClick={stopScanning}
                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Detener Escáner
                        </button>
                    )}
                    <button
                        onClick={() => {
                            stopScanning();
                            if (onClose) onClose();
                        }}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                        Cerrar
                    </button>
                </div>

                <div className="mt-4 space-y-2">
                    <p className="text-sm text-gray-500 text-center">
                        Apunta la cámara hacia el código QR del cliente
                    </p>
                    {error && error.includes('permisos') && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                            <p className="font-semibold mb-1">📱 Cómo dar permisos de cámara:</p>
                            <ul className="list-disc list-inside space-y-1 ml-2">
                                <li><strong>Chrome/Android:</strong> Configuración → Sitios → Cámara → Permitir</li>
                                <li><strong>Safari/iOS:</strong> Configuración → Safari → Cámara → Permitir</li>
                                <li>O toca el ícono de candado en la barra de direcciones</li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default QRScanner;
