import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Share2,
} from 'lucide-react';
import type { ExportFormat, ValidationFeedback } from '../types/banner';

interface ActionBarProps {
  disabled: boolean;
  exportingFormat: ExportFormat | 'share' | null;
  canReset: boolean;
  canShareFile: boolean;
  feedback: ValidationFeedback | null;
  onDownload: (format: ExportFormat) => void;
  onShare: () => void;
  onReset: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  disabled,
  exportingFormat,
  canReset,
  canShareFile,
  feedback,
  onDownload,
  onShare,
  onReset,
}) => {
  const isBusy = exportingFormat !== null;

  return (
    <section aria-label="Download and Reset Controls" className="w-full space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onDownload('png')}
          disabled={disabled || isBusy}
          className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          {exportingFormat === 'png' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Preparing PNG…</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download PNG</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onDownload('jpeg')}
          disabled={disabled || isBusy}
          className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          {exportingFormat === 'jpeg' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Preparing JPG…</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download JPG</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {canShareFile ? (
          <button
            type="button"
            onClick={onShare}
            disabled={disabled || isBusy}
            className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {exportingFormat === 'share' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                <span>Opening Share…</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Save / Share on Device</span>
              </>
            )}
          </button>
        ) : (
          <p className="text-xs text-slate-500">
            Exports at full original resolution with zero UI borders.
          </p>
        )}

        <button
          type="button"
          onClick={onReset}
          disabled={!canReset || isBusy}
          className="min-h-[44px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap ml-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Reset All</span>
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600"
              aria-hidden="true"
            />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </section>
  );
};
