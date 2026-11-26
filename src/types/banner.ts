export type PhotoFrameShape = 'circle' | 'rectangle' | 'rounded-rectangle' | 'custom';

export type TextAlignment = 'left' | 'center' | 'right';

export type ExportFormat = 'png' | 'jpeg';

export interface PhotoFrameBorderConfig {
  /** Border thickness in banner pixels (set 0 to preserve your banner artwork's own border) */
  width: number;
  /** Border color (any valid CSS color) */
  color: string;
}

export interface PhotoFrameConfig {
  /** Left edge X coordinate of the photo frame in original banner pixels */
  x: number;
  /** Top edge Y coordinate of the photo frame in original banner pixels */
  y: number;
  /** Width of the photo frame in original banner pixels */
  width: number;
  /** Height of the photo frame in original banner pixels */
  height: number;
  /** Mask shape for clipping the uploaded photo */
  shape: PhotoFrameShape;
  /** Corner radius in pixels when shape === 'rounded-rectangle' */
  borderRadius: number;
  /**
   * Custom mask polygon when shape === 'custom'.
   * Normalized [x, y] coordinates from 0 to 1 relative to the photo frame box.
   */
  customPolygon?: ReadonlyArray<readonly [number, number]>;
  /** Optional border drawn around the clipped photo */
  border?: PhotoFrameBorderConfig;
  /** Background color visible inside frame behind transparent PNG portraits */
  fallbackBackground?: string;
}

export interface PhotoCropConfig {
  /** Minimum allowed zoom factor (1.0 = exact cover fit inside frame) */
  minZoom: number;
  /** Maximum allowed zoom factor */
  maxZoom: number;
  /** Step increment for zoom slider */
  zoomStep: number;
  /** Default zoom factor on initial photo upload */
  defaultZoom: number;
  /** Default horizontal pan offset (-1 = far left, 0 = centered, +1 = far right) */
  defaultOffsetX: number;
  /** Default vertical pan offset (-1 = top, 0 = centered, +1 = bottom) */
  defaultOffsetY: number;
  /** Maximum dimension (px) used when decoding huge camera photos to prevent mobile crashes */
  maxWorkingPhotoDimension: number;
  /** Maximum accepted upload file size in megabytes */
  maxFileSizeMB: number;
}

export interface TextShadowConfig {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface BannerTextFieldConfig {
  /** Anchor X coordinate in original banner pixels */
  x: number;
  /** Top baseline Y coordinate in original banner pixels */
  y: number;
  /** Maximum text width in banner pixels before wrapping or auto-shrinking */
  maxWidth: number;
  /** Maximum number of wrapped lines allowed */
  maxLines: number;
  /** Default font size in banner pixels */
  fontSize: number;
  /** Minimum font size when auto-shrinking long text to prevent overflow */
  minFontSize: number;
  /** Line height multiplier (e.g. 1.25) */
  lineHeight: number;
  /** Font family stack (supports both English and Bangla scripts) */
  fontFamily: string;
  /** CSS font weight (400, 500, 600, 700) */
  fontWeight: number;
  /** Text fill color */
  color: string;
  /** Horizontal alignment relative to anchor x */
  align: TextAlignment;
  /** Optional subtle shadow for contrast on complex backgrounds */
  shadow?: TextShadowConfig;
  /** Sample text shown in input placeholder */
  placeholder: string;
  /** Maximum characters permitted in the input box */
  maxLength: number;
}

export interface FontPreset {
  id: string;
  label: string;
  fontFamily: string;
}

export interface BannerExportConfig {
  /** Base filename without extension (e.g. 'personalized-banner' -> personalized-banner.png) */
  filenamePrefix: string;
  /** JPEG compression quality between 0.1 and 1.0 */
  jpgQuality: number;
  /** Background color behind transparent pixels when exporting JPG */
  jpgBackgroundColor: string;
}

export interface BannerConfig {
  /** Path to the fixed banner image inside /public (default: 'banner.png') */
  bannerAssetPath: string;
  /**
   * Reference dimensions of the original banner in pixels.
   * When the image loads, the app ALWAYS renders and exports at the actual natural resolution
   * of /public/banner.png so the original artwork is never distorted or degraded.
   */
  dimensions: {
    width: number;
    height: number;
    /**
     * If true and your replaced /public/banner.png has different dimensions than `dimensions`,
     * coordinates scale proportionally. Set false to always use raw pixel coordinates.
     */
    scaleCoordinatesIfSizeDiffers: boolean;
  };
  photoFrame: PhotoFrameConfig;
  photoCrop: PhotoCropConfig;
  nameText: BannerTextFieldConfig;
  designationText: BannerTextFieldConfig & {
    /** Minimum vertical gap (px) below the final line of Name if Name wraps to multiple lines */
    minGapBelowName: number;
  };
  /** Allow visitors to optionally adjust font family, size, color, and alignment */
  allowUserTextStyleControls: boolean;
  /** Curated font options supporting both English and Bangla */
  fontPresets: ReadonlyArray<FontPreset>;
  /** Quick color swatches for optional user text customization */
  textColorPresets: ReadonlyArray<{ label: string; value: string }>;
  export: BannerExportConfig;
}

export interface PhotoTransform {
  zoom: number;
  /** Normalized pan offset from -1 to 1 */
  offsetX: number;
  /** Normalized pan offset from -1 to 1 */
  offsetY: number;
}

export interface UserPhotoState {
  image: HTMLImageElement | HTMLCanvasElement;
  previewUrl: string;
  fileName: string;
  originalWidth: number;
  originalHeight: number;
  fileSizeBytes: number;
}

export interface TextStyleOverrides {
  fontFamily: string;
  align: TextAlignment;
  nameColor: string;
  designationColor: string;
  /** Scale multiplier applied to configured font sizes (0.8 to 1.25) */
  fontScale: number;
}

export interface ValidationFeedback {
  type: 'error' | 'warning' | 'success' | 'info';
  message: string;
}
