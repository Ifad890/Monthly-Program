import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  ImagePlus,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  PhotoCropConfig,
  PhotoTransform,
  UserPhotoState,
  ValidationFeedback,
} from '../types/banner';
import { formatFileSize } from '../utils/imageLoader';

interface PhotoUploadPanelProps {
  userPhoto: UserPhotoState | null;
  photoLoading: boolean;
  photoTransform: PhotoTransform;
  cropConfig: PhotoCropConfig;
  feedback: ValidationFeedback | null;
  onSelectFile: (file: File) => void;
  onRemovePhoto: () => void;
  onTransformChange: (next: PhotoTransform) => void;
  onResetCrop: () => void;
}

export const PhotoUploadPanel: React.FC<PhotoUploadPanelProps> = ({
  userPhoto,
  photoLoading,
  photoTransform,
  cropConfig,
  feedback,
  onSelectFile,
  onRemovePhoto,
  onTransformChange,
  onResetCrop,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset value so picking the same filename again still triggers onChange
    event.target.value = '';
    if (file) {
      onSelectFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  const adjustZoom = (delta: number) => {
    const clamped = Math.max(
      cropConfig.minZoom,
      Math.min(cropConfig.maxZoom, Number((photoTransform.zoom + delta).toFixed(2)))
    );
    onTransformChange({ ...photoTransform, zoom: clamped });
  };

  const zoomPercent = Math.round(photoTransform.zoom * 100);

  return (
    <section
      aria-labelledby="photo-section-heading"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 id="photo-section-heading" className="text-base font-semibold text-slate-900">
          1. Portrait Photo
        </h2>
        <span className="text-xs text-slate-500">JPG, JPEG, PNG</span>
      </div>

      {/* Hidden native gallery/file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload portrait photo"
      />

      {!userPhoto ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed p-5 text-center transition-colors duration-150 ${
            isDragOver
              ? 'border-blue-600 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/70 hover:border-blue-400'
          }`}
        >
          <button
            type="button"
            onClick={openFilePicker}
            disabled={photoLoading}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-150 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {photoLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Processing Photo…</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Upload Photo</span>
              </>
            )}
          </button>
          <p className="mt-3 text-xs text-slate-500 leading-relaxed">
            Choose a clear portrait from your gallery or drag and drop here. Your photo stays on
            your device and is never altered.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Selected photo summary & Replace / Remove actions */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <img
              src={userPhoto.previewUrl}
              alt="Uploaded portrait thumbnail"
              className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900 truncate">{userPhoto.fileName}</p>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                {userPhoto.originalWidth} × {userPhoto.originalHeight} px ·{' '}
                {formatFileSize(userPhoto.fileSizeBytes)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={photoLoading}
                className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors cursor-pointer whitespace-nowrap"
                title="Replace uploaded photo"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={onRemovePhoto}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 transition-colors cursor-pointer"
                aria-label="Remove uploaded photo"
                title="Remove photo"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Zoom Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="photo-zoom-slider" className="text-xs font-semibold text-slate-700">
                Zoom
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums">{zoomPercent}%</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => adjustZoom(-0.15)}
                disabled={photoTransform.zoom <= cropConfig.minZoom}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors cursor-pointer shrink-0"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                id="photo-zoom-slider"
                type="range"
                min={cropConfig.minZoom}
                max={cropConfig.maxZoom}
                step={cropConfig.zoomStep}
                value={photoTransform.zoom}
                onChange={(e) =>
                  onTransformChange({
                    ...photoTransform,
                    zoom: parseFloat(e.target.value),
                  })
                }
                className="studio-slider flex-1"
              />
              <button
                type="button"
                onClick={() => adjustZoom(0.15)}
                disabled={photoTransform.zoom >= cropConfig.maxZoom}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors cursor-pointer shrink-0"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Reposition Controls (Horizontal & Vertical Pan) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="photo-pan-x" className="text-xs font-semibold text-slate-700">
                  Horizontal Position
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  {Math.round(photoTransform.offsetX * 100)}%
                </span>
              </div>
              <input
                id="photo-pan-x"
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={photoTransform.offsetX}
                onChange={(e) =>
                  onTransformChange({
                    ...photoTransform,
                    offsetX: parseFloat(e.target.value),
                  })
                }
                className="studio-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="photo-pan-y" className="text-xs font-semibold text-slate-700">
                  Vertical Position
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  {Math.round(photoTransform.offsetY * 100)}%
                </span>
              </div>
              <input
                id="photo-pan-y"
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={photoTransform.offsetY}
                onChange={(e) =>
                  onTransformChange({
                    ...photoTransform,
                    offsetY: parseFloat(e.target.value),
                  })
                }
                className="studio-slider"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onResetCrop}
              className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Center Photo</span>
            </button>
          </div>
        </div>
      )}

      {/* Validation & status feedback (explicit icon + text, never hue-only) */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-blue-200 bg-blue-50 text-blue-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </section>
  );
};
