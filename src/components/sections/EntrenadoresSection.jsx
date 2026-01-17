import React from 'react';
import Card from '../ui/Card';

function EntrenadoresSection() {
  return (
    <div className="w-full">
      <Card title="Entrenadores" className="w-full">
        <p className="text-brand-medium mb-4">Gestión de entrenadores (próximamente)</p>
        <div className="bg-brand-light rounded-lg p-6 border border-brand-light w-full">
          <p className="text-sm text-brand-medium">
            Esta sección estará disponible próximamente para gestionar entrenadores.
          </p>
        </div>
      </Card>
    </div>
  );
}

export default EntrenadoresSection;
