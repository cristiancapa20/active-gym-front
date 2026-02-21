import React, { useState, useEffect } from 'react';
import { sileo } from 'sileo';
import { configuracionService } from '../../services/api';
import Card from '../ui/Card';
import Button from '../ui/Button';

function ConfiguracionSection({ user }) {
  const [configuraciones, setConfiguraciones] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Definir los módulos disponibles
  const modulos = [
    {
      clave: 'modulo_qr',
      nombre: 'Módulo de Códigos QR',
      descripcion: 'Permite generar y escanear códigos QR para registro de asistencia',
      icon: '📱'
    },
    {
      clave: 'modulo_notificaciones',
      nombre: 'Módulo de Notificaciones',
      descripcion: 'Envía notificaciones sobre membresías próximas a vencer',
      icon: '🔔'
    },
    {
      clave: 'modulo_entrenadores',
      nombre: 'Módulo de Entrenadores',
      descripcion: 'Gestión de entrenadores del gimnasio',
      icon: '💪'
    },
    {
      clave: 'modulo_asistencia',
      nombre: 'Módulo de Asistencia',
      descripcion: 'Registro y consulta de asistencias de clientes',
      icon: '✅'
    }
  ];

  useEffect(() => {
    if (user?.gymId) {
      loadConfiguraciones();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.gymId]);

  const loadConfiguraciones = async () => {
    if (!user?.gymId) return;
    
    try {
      setLoading(true);
      const response = await configuracionService.getAll(user.gymId);
      if (response.success) {
        setConfiguraciones(response.data || {});
      } else {
        sileo.error({ title: 'Error al cargar configuraciones' });
      }
    } catch (error) {
      console.error('Error al cargar configuraciones:', error);
      sileo.error({ title: 'Error al cargar configuraciones' });
    } finally {
      setLoading(false);
    }
  };

  const toggleModulo = async (clave) => {
    if (!user?.gymId) return;
    
    try {
      setSaving(true);
      const valorActual = configuraciones[clave] !== false; // Por defecto true si no existe
      const nuevoValor = !valorActual;

      const response = await configuracionService.update(user.gymId, clave, nuevoValor);
      if (response.success) {
        setConfiguraciones(prev => ({
          ...prev,
          [clave]: nuevoValor
        }));
        sileo.success({ title: `Módulo ${nuevoValor ? 'activado' : 'desactivado'} exitosamente` });
      } else {
        sileo.error({ title: response.message || 'Error al actualizar configuración' });
      }
    } catch (error) {
      console.error('Error al actualizar configuración:', error);
      sileo.error({ title: 'Error al actualizar configuración' });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpdate = async (updates) => {
    if (!user?.gymId) return;
    
    try {
      setSaving(true);
      const response = await configuracionService.bulkUpdate(user.gymId, updates);
      if (response.success) {
        setConfiguraciones(prev => ({
          ...prev,
          ...updates
        }));
        sileo.success({ title: 'Configuraciones actualizadas exitosamente' });
      } else {
        sileo.error({ title: response.message || 'Error al actualizar configuraciones' });
      }
    } catch (error) {
      console.error('Error al actualizar configuraciones:', error);
      sileo.error({ title: 'Error al actualizar configuraciones' });
    } finally {
      setSaving(false);
    }
  };

  const activarTodos = () => {
    const updates = {};
    modulos.forEach(modulo => {
      updates[modulo.clave] = true;
    });
    handleBulkUpdate(updates);
  };

  const desactivarTodos = () => {
    const updates = {};
    modulos.forEach(modulo => {
      updates[modulo.clave] = false;
    });
    handleBulkUpdate(updates);
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-6 py-4 md:py-8">
        <Card title="Configuración de Módulos">
          <p className="text-brand-medium">Cargando configuraciones...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-4 md:py-8">
      <Card title="Configuración de Módulos">
        <div className="mb-6">
          <p className="text-brand-medium mb-4">
            Activa o desactiva los módulos del sistema. Los módulos desactivados no estarán disponibles para los usuarios.
          </p>
          <div className="flex gap-2 mb-6">
            <Button onClick={activarTodos} variant="primary" size="sm" disabled={saving}>
              Activar Todos
            </Button>
            <Button onClick={desactivarTodos} variant="secondary" size="sm" disabled={saving}>
              Desactivar Todos
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {modulos.map((modulo) => {
            const estaActivo = configuraciones[modulo.clave] !== false; // Por defecto true si no existe
            
            return (
              <div
                key={modulo.clave}
                className={`p-4 rounded-lg border-2 transition-all ${
                  estaActivo
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <span className="text-2xl">{modulo.icon}</span>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-brand-dark mb-1">
                        {modulo.nombre}
                      </h3>
                      <p className="text-sm text-brand-medium">
                        {modulo.descripcion}
                      </p>
                    </div>
                  </div>
                  <div className="ml-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={estaActivo}
                        onChange={() => toggleModulo(modulo.clave)}
                        disabled={saving}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                      <span className="ml-3 text-sm font-medium text-brand-dark">
                        {estaActivo ? 'Activo' : 'Inactivo'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export default ConfiguracionSection;
