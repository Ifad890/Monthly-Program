import type { UserPhotoState } from '../types/banner';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;

export interface PhotoValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates file type (JPG, JPEG, PNG only) and size before reading into memory.
 */
export function validatePhotoFile(file: File, maxFileSizeMB: number): PhotoValidationResult {
  const mimeLower = file.type.toLowerCase();
  const hasValidMime = ALLOWED_MIME_TYPES.has(mimeLower);
  const hasValidExt = ALLOWED_EXTENSIONS.test(file.name);

  // Some mobile browsers report empty file.type for gallery picks; check extension as fallback
  if (!hasValidMime && !(mimeLower === '' && hasValidExt)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, JPEG, or PNG portrait photo.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected image file appears to be empty. Please choose another photo.',
    };
  }

  const maxBytes = maxFileSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please select a photo under ${maxFileSizeMB} MB.`,
    };
  }

  return { valid: true };
}

/**
 * Loads the fixed banner asset from `/public/banner.png` cleanly without altering its resolution.
 */
export function loadFixedBannerImage(assetPath: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const cleanPath = assetPath.replace(/^\/+/, '');
    const src = `${normalizedBase}${cleanPath}`;

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error('Banner image loaded with invalid dimensions.'));
        return;
      }
      resolve(img);
    };
    img.onerror = () => {
      reject(
        new Error(
          `Could not load /public/${cleanPath}. Please verify the banner image exists in your public folder.`
        )
      );
    };
    img.src = src;
  });
}

function loadFileAsImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image file.'));
    img.src = objectUrl;
  });
}

/**
 * Safely prepares a user-uploaded portrait photo purely inside the browser.
 * Preserves the person's exact appearance with zero filters or AI alteration.
 * Downscales massive smartphone photos (e.g. 48MP) to a safe working canvas dimension
 * so iPhone Safari and Android Chrome never run out of canvas memory.
 */
export async function prepareUserPhoto(
  file: File,
  maxWorkingDimension: number
): Promise<UserPhotoState> {
  const objectUrl = URL.createObjectURL(file);

  try {
    // Prefer createImageBitmap when available (automatically honors EXIF orientation on mobile phones)
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file, {
          imageOrientation: 'from-image',
        });
        const originalWidth = bitmap.width;
        const originalHeight = bitmap.height;

        const maxEdge = Math.max(originalWidth, originalHeight);
        const scale = maxEdge > maxWorkingDimension ? maxWorkingDimension / maxEdge : 1;
        const targetWidth = Math.max(1, Math.round(originalWidth * scale));
        const targetHeight = Math.max(1, Math.round(originalHeight * scale));

        const workingCanvas = document.createElement('canvas');
        workingCanvas.width = targetWidth;
        workingCanvas.height = targetHeight;

        const ctx = workingCanvas.getContext('2d');
        if (!ctx) {
          bitmap.close();
          throw new Error('Browser canvas context is unavailable.');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
        bitmap.close();

        // Create a lightweight thumbnail preview URL
        const previewUrl = createThumbnailDataUrl(workingCanvas, 160);
        URL.revokeObjectURL(objectUrl);

        return {
          image: workingCanvas,
          previewUrl,
          fileName: file.name,
          originalWidth,
          originalHeight,
          fileSizeBytes: file.size,
        };
      } catch {
        // Fall through cleanly to HTMLImageElement loader if createImageBitmap options are unsupported
      }
    }

    const img = await loadFileAsImageElement(objectUrl);
    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    const maxEdge = Math.max(originalWidth, originalHeight);
    const scale = maxEdge > maxWorkingDimension ? maxWorkingDimension / maxEdge : 1;
    const targetWidth = Math.max(1, Math.round(originalWidth * scale));
    const targetHeight = Math.max(1, Math.round(originalHeight * scale));

    const workingCanvas = document.createElement('canvas');
    workingCanvas.width = targetWidth;
    workingCanvas.height = targetHeight;

    const ctx = workingCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const previewUrl = createThumbnailDataUrl(workingCanvas, 160);
    URL.revokeObjectURL(objectUrl);

    return {
      image: workingCanvas,
      previewUrl,
      fileName: file.name,
      originalWidth,
      originalHeight,
      fileSizeBytes: file.size,
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error instanceof Error
      ? error
      : new Error('Unable to process this image. Please try another JPG or PNG photo.');
  }
}

function createThumbnailDataUrl(source: HTMLCanvasElement, maxSize: number): string {
  const ratio = Math.min(maxSize / source.width, maxSize / source.height, 1);
  const thumb = document.createElement('canvas');
  thumb.width = Math.max(1, Math.round(source.width * ratio));
  thumb.height = Math.max(1, Math.round(source.height * ratio));
  const ctx = thumb.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(source, 0, 0, thumb.width, thumb.height);
  return thumb.toDataURL('image/jpeg', 0.82);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
