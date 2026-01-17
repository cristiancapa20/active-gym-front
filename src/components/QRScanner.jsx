import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import toast from 'react-hot-toast';
import { qrService, asistenciaService } from '../services/api';
import Button from './ui/Button';
import MessageAlert from './ui/MessageAlert';
import Modal from './ui/Modal';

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
                try {
                    if (html5QrCodeRef.current.isScanning()) {
                        html5QrCodeRef.current.stop().catch(() => {});
                    }
                    html5QrCodeRef.current.clear().catch(() => {});
                } catch (err) {
                    // Ignorar errores al limpiar
                }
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
            if (html5QrCodeRef.current) {
                try {
                    // Intentar detener el escáner
                    await html5QrCodeRef.current.stop();
                } catch (stopErr) {
                    // Si falla, intentar de nuevo o ignorar si ya está detenido
                    try {
                        await html5QrCodeRef.current.stop();
                    } catch (e) {
                        // Ignorar si ya está detenido o hay algún error
                    }
                }
                // Limpiar el escáner
                try {
                    await html5QrCodeRef.current.clear();
                } catch (clearErr) {
                    // Ignorar errores al limpiar
                }
            }
            setScanning(false);
        } catch (err) {
            console.error('Error al detener escáner:', err);
            // Forzar detención incluso si hay error
            setScanning(false);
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
                    // Mostrar toast de éxito
                    toast.success('Registro de asistencia exitoso');

                    // Llamar callback si existe
                    if (onScanSuccess) {
                        onScanSuccess(cliente, asistenciaResponse.data);
                    }

                    // Detener el escáner y cerrar el modal
                    await stopScanning();
                    
                    // Cerrar el modal después de un breve delay para que se vea el toast
                    setTimeout(() => {
                        if (onClose) onClose();
                    }, 500);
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
        <Modal
            isOpen={true}
            onClose={async () => {
                await stopScanning();
                if (onClose) onClose();
            }}
            title="Escanear Código QR"
            size="md"
        >
            <MessageAlert type="error" message={error} />
            <MessageAlert type="success" message={success} />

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
                    <Button
                        onClick={startScanning}
                        variant="primary"
                        className="flex-1"
                    >
                        Iniciar Escáner
                    </Button>
                ) : (
                    <Button
                        onClick={stopScanning}
                        variant="danger"
                        className="flex-1"
                    >
                        Detener Escáner
                    </Button>
                )}
                <Button
                    onClick={async () => {
                        await stopScanning();
                        if (onClose) onClose();
                    }}
                    variant="secondary"
                >
                    Cerrar
                </Button>
            </div>

            <div className="mt-4 space-y-2">
                <p className="text-sm text-brand-medium text-center">
                    Apunta la cámara hacia el código QR del cliente
                </p>
                {error && error.includes('permisos') && (
                    <div className="bg-brand-light border border-brand-medium rounded-lg p-3 text-xs text-brand-dark">
                        <p className="font-semibold mb-1">📱 Cómo dar permisos de cámara:</p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                            <li><strong>Chrome/Android:</strong> Configuración → Sitios → Cámara → Permitir</li>
                            <li><strong>Safari/iOS:</strong> Configuración → Safari → Cámara → Permitir</li>
                            <li>O toca el ícono de candado en la barra de direcciones</li>
                        </ul>
                    </div>
                )}
            </div>
        </Modal>
    );
}

export default QRScanner;
