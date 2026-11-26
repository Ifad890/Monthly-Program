import { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { BANNER_CONFIG } from './config/bannerConfig';
import type {
  ExportFormat,
  PhotoTransform,
  TextStyleOverrides,
  UserPhotoState,
  ValidationFeedback,
} from './types/banner';
import {
  loadFixedBannerImage,
  prepareUserPhoto,
  validatePhotoFile,
} from './utils/imageLoader';
import {
  generateBannerBlob,
  shareBannerFile,
  supportsNativeFileShare,
  triggerBlobDownload,
} from './utils/exportBanner';
import { BannerPreview } from './components/BannerPreview';
import { PhotoUploadPanel } from './components/PhotoUploadPanel';
import { PersonalInfoPanel } from './components/PersonalInfoPanel';
import { ActionBar } from './components/ActionBar';

function createDefaultPhotoTransform(): PhotoTransform {
  return {
    zoom: BANNER_CONFIG.photoCrop.defaultZoom,
    offsetX: BANNER_CONFIG.photoCrop.defaultOffsetX,
    offsetY: BANNER_CONFIG.photoCrop.defaultOffsetY,
  };
}

function createDefaultTextStyles(): TextStyleOverrides {
  return {
    fontFamily: BANNER_CONFIG.nameText.fontFamily,
    align: BANNER_CONFIG.nameText.align,
    nameColor: BANNER_CONFIG.nameText.color,
    designationColor: BANNER_CONFIG.designationText.color,
    fontScale: 1,
  };
}

export default function App() {
  const [bannerImage, setBannerImage] = useState<HTMLImageElement | null>(null);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  const [userPhoto, setUserPhoto] = useState<UserPhotoState | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoTransform, setPhotoTransform] = useState<PhotoTransform>(createDefaultPhotoTransform);
  const [photoFeedback, setPhotoFeedback] = useState<ValidationFeedback | null>(null);

  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [textStyles, setTextStyles] = useState<TextStyleOverrides>(createDefaultTextStyles);

  const [exportingFormat, setExportingFormat] = useState<ExportFormat | 'share' | null>(null);
  const [exportFeedback, setExportFeedback] = useState<ValidationFeedback | null>(null);

  const canShareFile = useMemo(() => supportsNativeFileShare(), []);

  // Load the fixed `/public/banner.png` asset once on startup (works offline once cached in memory)
  useEffect(() => {
    let active = true;
    setBannerLoading(true);
    setBannerError(null);

    loadFixedBannerImage(BANNER_CONFIG.bannerAssetPath)
      .then((img) => {
        if (!active) return;
        setBannerImage(img);
        setBannerLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBannerError(
          err instanceof Error ? err.message : 'Unable to load the fixed banner image.'
        );
        setBannerLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Trigger a clean canvas redraw once Google Fonts (English + Bangla) finish loading
  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setFontsReadyTick((n) => n + 1);
        })
        .catch(() => {
          // Offline fallback uses native device fonts cleanly
        });
    }
    return () => {
      active = false;
    };
  }, []);

  const handleSelectPhotoFile = useCallback(async (file: File) => {
    setExportFeedback(null);
    const validation = validatePhotoFile(file, BANNER_CONFIG.photoCrop.maxFileSizeMB);
    if (!validation.valid) {
      setPhotoFeedback({
        type: 'error',
        message: validation.error || 'Please upload a valid JPG, JPEG, or PNG image.',
      });
      return;
    }

    setPhotoLoading(true);
    setPhotoFeedback(null);

    try {
      const prepared = await prepareUserPhoto(
        file,
        BANNER_CONFIG.photoCrop.maxWorkingPhotoDimension
      );
      setUserPhoto(prepared);
      setPhotoTransform(createDefaultPhotoTransform());
      setPhotoFeedback({
        type: 'success',
        message: 'Photo ready. Adjust zoom or drag directly on the preview to frame your portrait.',
      });
    } catch (err: unknown) {
      setPhotoFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to read this photo. Please try a different JPG or PNG file.',
      });
    } finally {
      setPhotoLoading(false);
    }
  }, []);

  const handleRemovePhoto = useCallback(() => {
    setUserPhoto(null);
    setPhotoTransform(createDefaultPhotoTransform());
    setPhotoFeedback(null);
    setExportFeedback(null);
  }, []);

  const handleResetCrop = useCallback(() => {
    setPhotoTransform(createDefaultPhotoTransform());
  }, []);

  const canReset = useMemo(() => {
    const defaults = createDefaultTextStyles();
    const stylesModified =
      textStyles.fontFamily !== defaults.fontFamily ||
      textStyles.align !== defaults.align ||
      textStyles.nameColor !== defaults.nameColor ||
      textStyles.designationColor !== defaults.designationColor ||
      textStyles.fontScale !== defaults.fontScale;

    return Boolean(userPhoto || name.trim() || designation.trim() || stylesModified);
  }, [userPhoto, name, designation, textStyles]);

  const handleResetAll = useCallback(() => {
    setUserPhoto(null);
    setPhotoTransform(createDefaultPhotoTransform());
    setName('');
    setDesignation('');
    setTextStyles(createDefaultTextStyles());
    setPhotoFeedback(null);
    setExportFeedback(null);
  }, []);

  const handleDownload = useCallback(
    async (format: ExportFormat) => {
      if (!bannerImage) return;
      setExportingFormat(format);
      setExportFeedback(null);

      try {
        const result = await generateBannerBlob({
          bannerImage,
          config: BANNER_CONFIG,
          userPhoto: userPhoto ? userPhoto.image : null,
          photoTransform,
          name,
          designation,
          textStyles,
          format,
        });

        triggerBlobDownload(result.blob, result.filename);
        setExportFeedback({
          type: 'success',
          message: `Downloaded ${result.filename} (${bannerImage.naturalWidth} × ${bannerImage.naturalHeight} px).`,
        });
      } catch (err: unknown) {
        setExportFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Could not export the banner image. Please try again.',
        });
      } finally {
        setExportingFormat(null);
      }
    },
    [bannerImage, userPhoto, photoTransform, name, designation, textStyles]
  );

  const handleNativeShare = useCallback(async () => {
    if (!bannerImage) return;
    setExportingFormat('share');
    setExportFeedback(null);

    try {
      const result = await generateBannerBlob({
        bannerImage,
        config: BANNER_CONFIG,
        userPhoto: userPhoto ? userPhoto.image : null,
        photoTransform,
        name,
        designation,
        textStyles,
        format: 'png',
      });

      const shared = await shareBannerFile(result.blob, result.filename, result.mimeType);
      if (!shared) {
        // Fallback gracefully to direct download if OS share fails
        triggerBlobDownload(result.blob, result.filename);
        setExportFeedback({
          type: 'success',
          message: `Downloaded ${result.filename}.`,
        });
      }
    } catch (err: unknown) {
      setExportFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to prepare image for sharing.',
      });
    } finally {
      setExportingFormat(null);
    }
  }, [bannerImage, userPhoto, photoTransform, name, designation, textStyles]);

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-900">
      {/* Compact Top Bar (≤ 56px height on mobile) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Banner Studio
          </a>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
              Client-side · Private · Works offline
            </span>
            <button
              type="button"
              onClick={handleResetAll}
              disabled={!canReset}
              className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 max-w-2xl">
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            Personalize Your Official Banner
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            Upload your portrait photo, type your name and designation in English or Bangla, and
            download your high-resolution banner instantly.
          </p>
        </div>

        {/* Mobile-first stacked layout -> Balanced 12-column desktop workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Preview + Primary Download Actions (Top on mobile, sticky left on desktop) */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5">
              <BannerPreview
                bannerImage={bannerImage}
                bannerLoading={bannerLoading}
                bannerError={bannerError}
                photoLoading={photoLoading}
                config={BANNER_CONFIG}
                userPhoto={userPhoto}
                photoTransform={photoTransform}
                onPhotoTransformChange={setPhotoTransform}
                name={name}
                designation={designation}
                textStyles={textStyles}
                fontsReadyTick={fontsReadyTick}
              />

              <div className="pt-1 border-t border-slate-100">
                <ActionBar
                  disabled={!bannerImage || bannerLoading || photoLoading}
                  exportingFormat={exportingFormat}
                  canReset={canReset}
                  canShareFile={canShareFile}
                  feedback={exportFeedback}
                  onDownload={handleDownload}
                  onShare={handleNativeShare}
                  onReset={handleResetAll}
                />
              </div>
            </div>
          </div>

          {/* Personalization Controls (Stacked smoothly below preview on mobile, right column on desktop) */}
          <div className="lg:col-span-5 space-y-5">
            <PhotoUploadPanel
              userPhoto={userPhoto}
              photoLoading={photoLoading}
              photoTransform={photoTransform}
              cropConfig={BANNER_CONFIG.photoCrop}
              feedback={photoFeedback}
              onSelectFile={handleSelectPhotoFile}
              onRemovePhoto={handleRemovePhoto}
              onTransformChange={setPhotoTransform}
              onResetCrop={handleResetCrop}
            />

            <PersonalInfoPanel
              name={name}
              designation={designation}
              onNameChange={setName}
              onDesignationChange={setDesignation}
              config={BANNER_CONFIG}
              textStyles={textStyles}
              onTextStylesChange={setTextStyles}
            />
          </div>
        </div>
      </main>

      {/* Quiet Privacy Footer */}
      <footer className="mt-10 border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>
              100% browser-based processing. Your photo and details are never uploaded to any
              server.
            </span>
          </div>
          <span className="whitespace-nowrap">Works offline once loaded</span>
        </div>
      </footer>
    </div>
  );
}
