import { X, Download, FileText, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { CapDocument } from '../types';
import { formatDateES, formatFileSize } from '../utils/format';

interface CapPreviewModalProps {
  document: CapDocument;
  professionalName: string;
  onClose: () => void;
  adminControls?: {
    isAccountUpToDate: boolean;
    isAlreadyVerified: boolean;
    onApprove: () => void;
    onReject: () => void;
  };
}

export function CapPreviewModal({
  document: cap,
  professionalName,
  onClose,
  adminControls,
}: CapPreviewModalProps) {
  const isImage = cap.mimeType.startsWith('image/');
  const isPdf = cap.mimeType === 'application/pdf' || cap.fileName.toLowerCase().endsWith('.pdf');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-[#2042a3] dark:text-blue-400 truncate">
              CAP — {professionalName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
              {cap.fileName} · {formatFileSize(cap.sizeBytes)} · Cargado el{' '}
              {formatDateES(cap.uploadedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={cap.dataUrl}
              download={cap.fileName}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              aria-label="Cerrar vista previa"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-4 flex items-center justify-center min-h-[300px]">
          {isImage ? (
            <img
              src={cap.dataUrl}
              alt={`Certificado de Antecedentes Penales de ${professionalName}`}
              className="max-w-full max-h-[60vh] rounded-lg object-contain border border-slate-200 dark:border-slate-800 bg-white"
            />
          ) : isPdf ? (
            <iframe
              src={cap.dataUrl}
              title={`PDF CAP de ${professionalName}`}
              className="w-full h-[60vh] rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
            />
          ) : (
            <div className="text-center p-8 space-y-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md">
              <FileText className="w-12 h-12 text-[#2042a3] dark:text-blue-400 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">{cap.fileName}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Este formato de documento no tiene vista previa directa en el navegador. Usá el
                botón <strong>Descargar</strong> para abrirlo y revisarlo.
              </p>
              <a
                href={cap.dataUrl}
                download={cap.fileName}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
              >
                <Download className="w-4 h-4" />
                <span>Descargar certificado</span>
              </a>
            </div>
          )}
        </div>

        {/* Acciones de revisión (solo Admin) */}
        {adminControls && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="text-xs">
              {!adminControls.isAccountUpToDate ? (
                <p className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    La cuenta debe estar en estado «Al día» para otorgar Verificado Premium.
                  </span>
                </p>
              ) : adminControls.isAlreadyVerified ? (
                <p className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Este profesional ya cuenta con insignia Verificado Premium.</span>
                </p>
              ) : (
                <p className="text-slate-600 dark:text-slate-400">
                  Verificá la autenticidad y vigencia del CAP antes de aprobar.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={adminControls.onReject}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Rechazar / Pedir nuevo</span>
              </button>
              <button
                type="button"
                disabled={!adminControls.isAccountUpToDate}
                onClick={adminControls.onApprove}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {adminControls.isAlreadyVerified
                    ? 'Mantener Verificado Premium'
                    : 'Aprobar Verificado Premium'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
