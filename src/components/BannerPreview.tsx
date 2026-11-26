import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Move } from 'lucide-react';
import type {
  BannerConfig,
  PhotoTransform,
  TextStyleOverrides,
  UserPhotoState,
} from '../types/banner';
import {
  computePhotoDrawMetrics,
  getScaledFrameGeometry,
  renderPersonalizedBanner,
} from '../utils/canvasRenderer';

interface BannerPreviewProps {
  bannerImage: HTMLImageElement | null;
  bannerLoading: boolean;
  bannerError: string | null;
  photoLoading: boolean;
  config: BannerConfig;
  userPhoto: UserPhotoState | null;
  photoTransform: PhotoTransform;
  onPhotoTransformChange: (next: PhotoTransform) => void;
  name: string;
  designation: string;
  textStyles: TextStyleOverrides;
  fontsReadyTick: number;
}

export const BannerPreview: React.FC<BannerPreviewProps> = ({
  bannerImage,
  bannerLoading,
  bannerError,
  photoLoading,
  config,
  userPhoto,
  photoTransform,
  onPhotoTransformChange,
  name,
  designation,
  textStyles,
  fontsReadyTick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
    maxPanX: number;
    maxPanY: number;
    canvasScaleX: number;
    canvasScaleY: number;
  } | null>(null);

  // Re-render real-time HTML5 Canvas preview whenever any input changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bannerImage) return;

    const rafId = window.requestAnimationFrame(() => {
      renderPersonalizedBanner({
        canvas,
        bannerImage,
        config,
        userPhoto: userPhoto ? userPhoto.image : null,
        photoTransform,
        name,
        designation,
        textStyles,
        isExport: false,
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [
    bannerImage,
    config,
    userPhoto,
    photoTransform,
    name,
    designation,
    textStyles,
    fontsReadyTick,
  ]);

  const isPointerInsidePhotoFrame = useCallback(
    (clientX: number, clientY: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas || !bannerImage) return false;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const bx = (clientX - rect.left) * scaleX;
      const by = (clientY - rect.top) * scaleY;

      const geom = getScaledFrameGeometry(bannerImage, config);
      return (
        bx >= geom.x &&
        bx <= geom.x + geom.width &&
        by >= geom.y &&
        by <= geom.y + geom.height
      );
    },
    [bannerImage, config]
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!userPhoto || !bannerImage || !canvasRef.current) return;
    if (!isPointerInsidePhotoFrame(event.clientX, event.clientY)) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const photoW =
      userPhoto.image instanceof HTMLImageElement
        ? userPhoto.image.naturalWidth
        : userPhoto.image.width;
    const photoH =
      userPhoto.image instanceof HTMLImageElement
        ? userPhoto.image.naturalHeight
        : userPhoto.image.height;

    const geom = getScaledFrameGeometry(bannerImage, config);
    const metrics = computePhotoDrawMetrics(
      photoW,
      photoH,
      geom.width,
      geom.height,
      geom.x,
      geom.y,
      photoTransform
    );

    if (metrics.maxPanX <= 0.5 && metrics.maxPanY <= 0.5) return;

    canvas.setPointerCapture(event.pointerId);
    setIsDraggingPhoto(true);

    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startOffsetX: photoTransform.offsetX,
      startOffsetY: photoTransform.offsetY,
      maxPanX: metrics.maxPanX,
      maxPanY: metrics.maxPanY,
      canvasScaleX: canvas.width / rect.width,
      canvasScaleY: canvas.height / rect.height,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaCanvasX = (event.clientX - drag.startClientX) * drag.canvasScaleX;
    const deltaCanvasY = (event.clientY - drag.startClientY) * drag.canvasScaleY;

    const nextOffsetX =
      drag.maxPanX > 0.5
        ? Math.max(-1, Math.min(1, drag.startOffsetX + deltaCanvasX / drag.maxPanX))
        : drag.startOffsetX;
    const nextOffsetY =
      drag.maxPanY > 0.5
        ? Math.max(-1, Math.min(1, drag.startOffsetY + deltaCanvasY / drag.maxPanY))
        : drag.startOffsetY;

    onPhotoTransformChange({
      ...photoTransform,
      offsetX: Number(nextOffsetX.toFixed(3)),
      offsetY: Number(nextOffsetY.toFixed(3)),
    });
  };

  const handlePointerUpOrCancel = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragStateRef.current = null;
    setIsDraggingPhoto(false);
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture was already released
    }
  };

  const naturalWidth = bannerImage?.naturalWidth || config.dimensions.width;
  const naturalHeight = bannerImage?.naturalHeight || config.dimensions.height;
  const aspectRatio = `${naturalWidth} / ${naturalHeight}`;

  return (
    <section aria-label="Live Banner Preview" className="w-full">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 className="text-sm font-semibold text-slate-900">Live Preview</h2>
        <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span>
            {naturalWidth} × {naturalHeight} px
          </span>
          <span aria-hidden="true">·</span>
          <span>Original ratio</span>
        </div>
      </div>

      <div
        className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5 shadow-sm"
        style={{ aspectRatio }}
      >
        {bannerError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-100">
            <AlertCircle className="w-8 h-8 text-red-600 mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-900 mb-1">Banner Image Not Found</p>
            <p className="text-xs text-slate-600 max-w-md leading-relaxed">{bannerError}</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={`block w-full h-full object-contain select-none ${
              userPhoto
                ? isDraggingPhoto
                  ? 'cursor-grabbing touch-none'
                  : 'cursor-grab touch-none'
                : 'cursor-default'
            }`}
            aria-label="Personalized banner preview canvas"
          />
        )}

        {(bannerLoading || photoLoading) && !bannerError && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-white/80 backdrop-blur-xs"
          >
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-700">
              {bannerLoading ? 'Loading official banner…' : 'Preparing portrait photo…'}
            </span>
          </div>
        )}
      </div>

      {userPhoto && !bannerError && (
        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Move className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          <span>Tip: Drag directly on your photo inside the banner or use the sliders to adjust framing.</span>
        </p>
      )}
    </section>
  );
};
