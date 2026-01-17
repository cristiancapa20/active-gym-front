import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';

function InicioSection({ user, clientes, clienteData, onNavigateToClientes, onShowQRScanner }) {
  if (user.tipo === 'admin') {
    return (
      <div className="space-y-6 w-full">
        <div className="w-full">
          <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4 sm:mb-6">Active Gym Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm">
              <h3 className="text-xs md:text-sm font-medium text-gray-600 mb-2">Total Clientes</h3>
              <p className="text-3xl md:text-4xl font-bold text-brand-dark">{clientes.length}</p>
            </div>
            <div className="bg-brand-dark rounded-lg p-4 md:p-6 text-white shadow-lg">
              <h3 className="text-xs md:text-sm font-medium text-gray-300 mb-2">Clientes Activos</h3>
              <p className="text-3xl md:text-4xl font-bold text-white">
                {clientes.filter(c => c.activo).length}
              </p>
            </div>
            <div className="bg-brand-accent rounded-lg p-4 md:p-6 text-white shadow-lg">
              <h3 className="text-xs md:text-sm font-medium text-red-100 mb-2">Clientes Inactivos</h3>
              <p className="text-3xl md:text-4xl font-bold text-white">
                {clientes.filter(c => !c.activo).length}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm sm:col-span-2 lg:col-span-1">
              <h3 className="text-xs md:text-sm font-medium text-gray-600 mb-2">Acciones Rápidas</h3>
              <div className="flex flex-col sm:flex-row lg:flex-col space-y-2 sm:space-y-0 sm:space-x-2 lg:space-x-0 lg:space-y-2 mt-3">
                <Button
                  onClick={onNavigateToClientes}
                  variant="primary"
                  size="sm"
                  className="w-full sm:w-auto lg:w-full"
                >
                  + Nuevo Cliente
                </Button>
                <Button
                  onClick={onShowQRScanner}
                  variant="success"
                  size="sm"
                  className="w-full sm:w-auto lg:w-full"
                >
                  📷 Escanear QR
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="space-y-6">
        <Card title="Bienvenido">
          <p className="text-brand-medium mb-4">
            Bienvenido a tu panel de control, {user.nombre} {user.apellido || ''}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clienteData && clienteData.membresias && clienteData.membresias.length > 0 && (
              <div className="bg-brand-light rounded-lg p-4 border border-brand-light">
                <h3 className="text-sm font-medium text-brand-medium mb-2">Membresía Activa</h3>
                <p className="text-lg font-semibold text-brand-dark">
                  {clienteData.membresias.find(m => m.activa)?.tipo || 'N/A'}
                </p>
              </div>
            )}
            {clienteData && clienteData.qrs && clienteData.qrs.length > 0 && (
              <div className="bg-brand-light rounded-lg p-4 border border-brand-light">
                <h3 className="text-sm font-medium text-brand-medium mb-2">QR Activo</h3>
                <p className="text-lg font-semibold text-brand-dark">
                  {clienteData.qrs.find(qr => qr.activo) ? '✓ Disponible' : '✗ Inactivo'}
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }
}

export default InicioSection;
