import type { BannerConfig } from '../types/banner';

/**
 * ============================================================================
 * PERSONALIZED BANNER GENERATOR — MASTER CONFIGURATION
 * ============================================================================
 *
 * HOW TO USE YOUR OWN BANNER:
 * 1. Replace `/public/banner.png` with your original banner image (keep exact filename `banner.png`).
 *    The app preserves 100% of your original image at its exact natural resolution and aspect ratio.
 * 2. Update `dimensions.width` and `dimensions.height` below to match your banner's pixel dimensions.
 * 3. Adjust `photoFrame` (x, y, width, height, shape) to align with the photo area on your banner.
 * 4. Adjust `nameText` and `designationText` coordinates, font sizes, colors, and alignment.
 *
 * TIP: All x, y, width, height, and fontSize values are measured in original banner pixels
 * starting from the top-left corner (0, 0).
 */
export const BANNER_CONFIG: BannerConfig = {
  // --------------------------------------------------------------------------
  // 1. ORIGINAL BANNER ASSET & DIMENSIONS
  // --------------------------------------------------------------------------
  bannerAssetPath: 'banner.png',
  dimensions: {
    width: 1600,
    height: 900,
    // Keeps layout proportional if you replace banner.png before updating coordinates
    scaleCoordinatesIfSizeDiffers: true,
  },

  // --------------------------------------------------------------------------
  // 2, 3 & 4. PHOTO FRAME COORDINATES, SIZE & SHAPE
  // --------------------------------------------------------------------------
  photoFrame: {
    // Top-left X and Y of the photo frame bounding box (in banner pixels)
    x: 130,
    y: 220,
    // Width and height of the photo frame (in banner pixels)
    width: 460,
    height: 460,
    // Supported shapes: 'circle' | 'rectangle' | 'rounded-rectangle' | 'custom'
    shape: 'circle',
    // Used only when shape is 'rounded-rectangle'
    borderRadius: 28,
    // Used only when shape is 'custom' (normalized 0..1 polygon points inside the frame box).
    // Example hexagon mask:
    customPolygon: [
      [0.5, 0],
      [1, 0.25],
      [1, 0.75],
      [0.5, 1],
      [0, 0.75],
      [0, 0.25],
    ],
    // Optional stroke around the clipped photo (set width: 0 to keep your banner's own border untouched)
    border: {
      width: 0,
      color: '#FFFFFF',
    },
    // Background fill behind transparent PNG portraits
    fallbackBackground: '#0F2142',
  },

  // --------------------------------------------------------------------------
  // 5. PHOTO ZOOM & CROP SETTINGS
  // --------------------------------------------------------------------------
  photoCrop: {
    minZoom: 1,
    maxZoom: 3,
    zoomStep: 0.05,
    defaultZoom: 1,
    defaultOffsetX: 0,
    defaultOffsetY: 0,
    // Automatically scales huge 20MP+ smartphone uploads safely in memory without losing banner crispness
    maxWorkingPhotoDimension: 2400,
    maxFileSizeMB: 25,
  },

  // --------------------------------------------------------------------------
  // 6 & 8. NAME TEXT POSITION & TYPOGRAPHY (Supports Bangla & English)
  // --------------------------------------------------------------------------
  nameText: {
    x: 690,
    y: 430,
    maxWidth: 790,
    maxLines: 2,
    fontSize: 64,
    minFontSize: 34,
    lineHeight: 1.2,
    fontFamily: "'Plus Jakarta Sans', 'Hind Siliguri', sans-serif",
    fontWeight: 700,
    color: '#FFFFFF',
    align: 'left',
    shadow: {
      color: 'rgba(6, 17, 38, 0.45)',
      blur: 14,
      offsetX: 0,
      offsetY: 3,
    },
    placeholder: 'e.g. Dr. Arifur Rahman / ডা. আরিফুর রহমান',
    maxLength: 70,
  },

  // --------------------------------------------------------------------------
  // 7 & 8. DESIGNATION TEXT POSITION & TYPOGRAPHY (Supports Bangla & English)
  // --------------------------------------------------------------------------
  designationText: {
    x: 690,
    y: 525,
    maxWidth: 790,
    maxLines: 2,
    fontSize: 32,
    minFontSize: 20,
    lineHeight: 1.35,
    fontFamily: "'Plus Jakarta Sans', 'Hind Siliguri', sans-serif",
    fontWeight: 500,
    color: '#BFDBFE',
    align: 'left',
    shadow: {
      color: 'rgba(6, 17, 38, 0.35)',
      blur: 10,
      offsetX: 0,
      offsetY: 2,
    },
    minGapBelowName: 20,
    placeholder: 'e.g. Senior Research Director / সিনিয়র রিসার্চ ডিরেক্টর',
    maxLength: 90,
  },

  // --------------------------------------------------------------------------
  // VISITOR TEXT CUSTOMIZATION OPTIONS
  // Set `allowUserTextStyleControls: false` to strictly lock brand font/color/alignment.
  // --------------------------------------------------------------------------
  allowUserTextStyleControls: true,
  fontPresets: [
    {
      id: 'modern-sans',
      label: 'Modern Sans (EN + বাংলা)',
      fontFamily: "'Plus Jakarta Sans', 'Hind Siliguri', sans-serif",
    },
    {
      id: 'editorial-serif',
      label: 'Editorial Serif (EN + বাংলা)',
      fontFamily: "'Playfair Display', 'Noto Serif Bengali', Georgia, serif",
    },
    {
      id: 'system-clean',
      label: 'System Clean (Offline Native)',
      fontFamily: "system-ui, -apple-system, 'Segoe UI', 'Hind Siliguri', sans-serif",
    },
  ],
  textColorPresets: [
    { label: 'Pure White', value: '#FFFFFF' },
    { label: 'Soft Sky', value: '#BFDBFE' },
    { label: 'Warm Gold', value: '#FDE68A' },
    { label: 'Slate Ink', value: '#0F172A' },
    { label: 'Royal Blue', value: '#1D4ED8' },
  ],

  // --------------------------------------------------------------------------
  // EXPORT SETTINGS
  // --------------------------------------------------------------------------
  export: {
    filenamePrefix: 'personalized-banner',
    jpgQuality: 0.95,
    jpgBackgroundColor: '#FFFFFF',
  },
};
