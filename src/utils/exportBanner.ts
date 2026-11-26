import type {
  BannerConfig,
  ExportFormat,
  PhotoTransform,
  TextStyleOverrides,
} from '../types/banner';
import { renderPersonalizedBanner } from './canvasRenderer';

export interface ExportBannerParams {
  bannerImage: HTMLImageElement;
  config: BannerConfig;
  userPhoto: HTMLImageElement | HTMLCanvasElement | null;
  photoTransform: PhotoTransform;
  name: string;
  designation: string;
  textStyles: TextStyleOverrides;
  format: ExportFormat;
}

export interface ExportBannerResult {
  blob: Blob;
  filename: string;
  mimeType: string;
}

/**
 * Generates a full-resolution Blob from an offscreen canvas containing ONLY
 * the original fixed banner, clipped portrait photo, name, and designation —
 * with zero website UI controls, borders, or preview guides.
 */
export async function generateBannerBlob(
  params: ExportBannerParams
): Promise<ExportBannerResult> {
  const { format, config } = params;

  // Ensure web fonts (if loaded) are settled before drawing export canvas
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);
    } catch {
      // Proceed cleanly with system/cached fonts when offline
    }
  }

  const exportCanvas = document.createElement('canvas');
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const extension = format === 'png' ? 'png' : 'jpg';
  const filename = `${config.export.filenamePrefix}.${extension}`;

  renderPersonalizedBanner({
    canvas: exportCanvas,
    bannerImage: params.bannerImage,
    config: params.config,
    userPhoto: params.userPhoto,
    photoTransform: params.photoTransform,
    name: params.name,
    designation: params.designation,
    textStyles: params.textStyles,
    isExport: true,
    backgroundFill: format === 'jpeg' ? config.export.jpgBackgroundColor : undefined,
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    const quality = format === 'jpeg' ? config.export.jpgQuality : undefined;
    exportCanvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Failed to encode banner image. Please try again.'));
        }
      },
      mimeType,
      quality
    );
  });

  // Free offscreen canvas memory immediately (critical on iPhone Safari)
  exportCanvas.width = 0;
  exportCanvas.height = 0;

  return { blob, filename, mimeType };
}

/**
 * Triggers a reliable file download on Desktop, Android Chrome, and iPhone iOS Safari.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Delay revoking object URL so iOS Safari and mobile download managers finish reading the blob
  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 15000);
}

/**
 * Detects whether the device supports native OS file sharing (e.g., iPhone Save to Photos / Android Share Sheet).
 */
export function supportsNativeFileShare(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (typeof navigator.canShare !== 'function' || typeof File === 'undefined') {
    return false;
  }
  try {
    const testFile = new File([''], 'test.png', { type: 'image/png' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}

/**
 * Opens the native mobile Share / Save to Photos sheet when supported.
 */
export async function shareBannerFile(
  blob: Blob,
  filename: string,
  mimeType: string
): Promise<boolean> {
  if (!supportsNativeFileShare()) return false;
  const file = new File([blob], filename, { type: mimeType });
  try {
    await navigator.share({
      files: [file],
      title: 'Personalized Banner',
    });
    return true;
  } catch (err) {
    // User cancelling the share sheet is not an error
    if (err instanceof DOMException && err.name === 'AbortError') {
      return true;
    }
    return false;
  }
}
