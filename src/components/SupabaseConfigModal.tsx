import React, { useState, useEffect } from 'react';
import { 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  ExternalLink, 
  X, 
  RefreshCw, 
  Terminal, 
  Key, 
  Globe, 
  ShieldCheck,
  Check
} from 'lucide-react';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  isSupabaseConfigured, 
  dentalDb, 
  SUPABASE_SQL_SCHEMA 
} from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectedChange?: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConnectedChange
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'sql' | 'guide'>('config');

  useEffect(() => {
    if (isOpen) {
      const creds = getSupabaseCredentials();
      setUrl(creds.url);
      setAnonKey(creds.anonKey);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveAndTest = async () => {
    saveSupabaseCredentials(url, anonKey);
    setTesting(true);
    setStatusMessage({ type: 'info', text: 'Verificando conexión con tu base de datos Supabase...' });

    const result = await dentalDb.testConnection();
    setTesting(false);

    if (result.success) {
      setStatusMessage({ type: 'success', text: result.message });
      onConnectedChange?.();
    } else {
      setStatusMessage({ type: 'error', text: result.message });
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    const res = await dentalDb.seedInitialData();
    setSeeding(false);
    if (res.success) {
      setStatusMessage({ type: 'success', text: res.message });
      onConnectedChange?.();
    } else {
      setStatusMessage({ type: 'error', text: res.message });
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const isConfigured = isSupabaseConfigured();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">Configuración de Base de Datos Supabase</h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  isConfigured 
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  {isConfigured ? 'Conectado a Supabase' : 'Modo Local (Sin Supabase)'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                PostgreSQL en la nube para pacientes, citas y odontograma
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'config'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            Credenciales Supabase
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'sql'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Script SQL (Tablas & RLS)
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Guía Rápida (3 pasos)
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'config' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 leading-relaxed flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-950">Conexión directa y persistente con Supabase</p>
                  <p className="mt-0.5 text-emerald-800">
                    Ingresa las credenciales de tu proyecto Supabase (disponibles en <strong>Project Settings → API</strong>).
                    Tus datos se sincronizarán en tiempo real con las tablas PostgreSQL.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Project URL (URL del Proyecto Supabase)
                </label>
                <input
                  type="text"
                  placeholder="https://xyzabcdefg.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-slate-800"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Ejemplo: https://abcdefghijklm.supabase.co
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Anon / Public Key (Clave Pública)
                </label>
                <textarea
                  rows={3}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-slate-800"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  La clave pública anónima de tu proyecto (clave segura para frontend)
                </span>
              </div>

              {/* Status Message */}
              {statusMessage && (
                <div className={`p-3 rounded-lg text-xs flex items-start gap-2 border ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : statusMessage.type === 'error'
                    ? 'bg-red-50 text-red-800 border-red-300'
                    : 'bg-blue-50 text-blue-800 border-blue-300'
                }`}>
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveAndTest}
                  disabled={testing}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium text-xs hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                  {testing ? 'Comprobando...' : 'Guardar y Probar Conexión'}
                </button>

                {isConfigured && (
                  <button
                    type="button"
                    onClick={handleSeed}
                    disabled={seeding}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-white font-medium text-xs hover:bg-slate-900 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Database className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
                    {seeding ? 'Sembrando datos...' : 'Sembrar Pacientes y Citas en Supabase'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setUrl('');
                    setAnonKey('');
                    saveSupabaseCredentials('', '');
                    setStatusMessage({ type: 'info', text: 'Supabase desconectado. La app usará almacenamiento local del navegador.' });
                    onConnectedChange?.();
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 text-xs hover:bg-slate-100 transition-colors"
                >
                  Restablecer / Desconectar
                </button>
              </div>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Esquema DDL de Base de Datos para Supabase
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Copia y pega este código en el <strong>SQL Editor</strong> de Supabase y presiona <strong>RUN</strong>.
                  </p>
                </div>
                <button
                  onClick={handleCopySql}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '¡Copiado!' : 'Copiar Código SQL'}
                </button>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-[340px] leading-relaxed">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  1
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 mb-0.5">Crear Proyecto en Supabase</h5>
                  <p className="text-slate-600">
                    Ingresa a <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-700 font-semibold underline inline-flex items-center gap-0.5">supabase.com <ExternalLink className="w-2.5 h-2.5" /></a>, crea una cuenta gratuita y genera un nuevo proyecto (e.g. <em>clinica-dental</em>).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  2
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 mb-0.5">Ejecutar el Script SQL</h5>
                  <p className="text-slate-600">
                    En el menú lateral de Supabase ve a <strong>SQL Editor</strong>, abre un nuevo query, pega el código de la pestaña <strong>Script SQL</strong> y haz clic en <strong>RUN</strong>. Esto creará las tablas <code>patients</code> y <code>appointments</code> con sus políticas de seguridad.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  3
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 mb-0.5">Copiar URL y Anon Key</h5>
                  <p className="text-slate-600">
                    Ve a <strong>Project Settings → API</strong> en Supabase, copia el <strong>Project URL</strong> y la clave <strong>anon / public</strong>, pégalos en la pestaña <strong>Credenciales Supabase</strong> de este modal y haz clic en <strong>Guardar y Probar Conexión</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{isConfigured ? 'Base de datos Supabase conectada' : 'Almacenamiento local activo (offline ready)'}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
