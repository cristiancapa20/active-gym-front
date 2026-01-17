import React from 'react';
import Button from '../ui/Button';

function AsistenciaCard({ onStartScan }) {
  return (
    <div className="mb-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8">
        <div className="flex flex-col items-center text-center space-y-4">
          {/* Ícono QR grande */}
          <div className="w-20 h-20 md:w-24 md:h-24 bg-brand-sidebar rounded-lg flex items-center justify-center shadow-lg">
            <svg className="w-12 h-12 md:w-16 md:h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm0 4h3v2h-3v-2zm-4-4h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 0h2v2h-2v-2z"/>
            </svg>
          </div>
          
          {/* Título */}
          <h3 className="text-xl md:text-2xl font-bold text-brand-dark">
            Registro de Asistencia
          </h3>
          
          {/* Texto descriptivo */}
          <p className="text-sm md:text-base text-brand-medium max-w-md">
            Escanea el código QR de los clientes para registrar su asistencia al gimnasio
          </p>
          
          {/* Botón grande */}
          <Button
            onClick={onStartScan}
            variant="primary"
            size="lg"
            className="w-full md:w-auto px-8 py-3 flex items-center justify-center space-x-2 mt-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Iniciar escaneo</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AsistenciaCard;
