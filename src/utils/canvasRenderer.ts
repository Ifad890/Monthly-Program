import type {
  BannerConfig,
  BannerTextFieldConfig,
  PhotoFrameConfig,
  PhotoTransform,
  TextStyleOverrides,
} from '../types/banner';

export interface RenderBannerOptions {
  canvas: HTMLCanvasElement;
  bannerImage: HTMLImageElement;
  config: BannerConfig;
  userPhoto: HTMLImageElement | HTMLCanvasElement | null;
  photoTransform: PhotoTransform;
  name: string;
  designation: string;
  textStyles: TextStyleOverrides;
  /** True when generating the final downloadable file (omits preview-only guides) */
  isExport: boolean;
  /** Optional solid background fill behind transparent banner pixels (used for JPG export) */
  backgroundFill?: string;
}

export interface ScaledFrameGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius: number;
  scaleX: number;
  scaleY: number;
  uniformScale: number;
}

/**
 * Resolves exact frame geometry in the actual natural pixel coordinates of `/public/banner.png`.
 */
export function getScaledFrameGeometry(
  bannerImage: HTMLImageElement,
  config: BannerConfig
): ScaledFrameGeometry {
  const actualW = bannerImage.naturalWidth || config.dimensions.width;
  const actualH = bannerImage.naturalHeight || config.dimensions.height;

  const shouldScale =
    config.dimensions.scaleCoordinatesIfSizeDiffers &&
    (actualW !== config.dimensions.width || actualH !== config.dimensions.height);

  const scaleX = shouldScale ? actualW / config.dimensions.width : 1;
  const scaleY = shouldScale ? actualH / config.dimensions.height : 1;
  const uniformScale = Math.min(scaleX, scaleY);

  return {
    x: config.photoFrame.x * scaleX,
    y: config.photoFrame.y * scaleY,
    width: config.photoFrame.width * scaleX,
    height: config.photoFrame.height * scaleY,
    borderRadius: config.photoFrame.borderRadius * uniformScale,
    scaleX,
    scaleY,
    uniformScale,
  };
}

/**
 * Builds the exact clipping path for the configured photo frame shape.
 */
function tracePhotoFramePath(
  ctx: CanvasRenderingContext2D,
  frame: PhotoFrameConfig,
  geom: ScaledFrameGeometry
): void {
  const { x, y, width, height, borderRadius } = geom;
  ctx.beginPath();

  if (frame.shape === 'circle') {
    const cx = x + width / 2;
    const cy = y + height / 2;
    const rx = width / 2;
    const ry = height / 2;
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (frame.shape === 'rounded-rectangle') {
    const r = Math.min(borderRadius, width / 2, height / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    return;
  }

  if (frame.shape === 'custom' && frame.customPolygon && frame.customPolygon.length >= 3) {
    frame.customPolygon.forEach(([nx, ny], idx) => {
      const px = x + nx * width;
      const py = y + ny * height;
      if (idx === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    });
    ctx.closePath();
    return;
  }

  // Default: 'rectangle'
  ctx.rect(x, y, width, height);
  ctx.closePath();
}

export interface PhotoDrawMetrics {
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
  maxPanX: number;
  maxPanY: number;
}

/**
 * Computes cover-fit dimensions and clamped pan bounds so the uploaded portrait
 * always fills the entire photo frame without leaving blank gaps.
 */
export function computePhotoDrawMetrics(
  photoWidth: number,
  photoHeight: number,
  frameWidth: number,
  frameHeight: number,
  frameX: number,
  frameY: number,
  transform: PhotoTransform
): PhotoDrawMetrics {
  const coverScale = Math.max(frameWidth / photoWidth, frameHeight / photoHeight);
  const totalScale = coverScale * Math.max(1, transform.zoom);

  const drawWidth = photoWidth * totalScale;
  const drawHeight = photoHeight * totalScale;

  const maxPanX = Math.max(0, (drawWidth - frameWidth) / 2);
  const maxPanY = Math.max(0, (drawHeight - frameHeight) / 2);

  const clampedOffsetX = Math.max(-1, Math.min(1, transform.offsetX));
  const clampedOffsetY = Math.max(-1, Math.min(1, transform.offsetY));

  const centerX = frameX + frameWidth / 2;
  const centerY = frameY + frameHeight / 2;

  const drawX = centerX - drawWidth / 2 + clampedOffsetX * maxPanX;
  const drawY = centerY - drawHeight / 2 + clampedOffsetY * maxPanY;

  return {
    drawX,
    drawY,
    drawWidth,
    drawHeight,
    maxPanX,
    maxPanY,
  };
}

/**
 * Draws an unobtrusive, preview-only empty state inside the portrait frame
 * before the visitor uploads their photo. Never rendered during export.
 */
function drawPreviewPhotoHint(
  ctx: CanvasRenderingContext2D,
  geom: ScaledFrameGeometry
): void {
  const cx = geom.x + geom.width / 2;
  const cy = geom.y + geom.height / 2;
  const unit = Math.min(geom.width, geom.height);

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';

  // Minimal portrait silhouette
  const headRadius = unit * 0.13;
  ctx.beginPath();
  ctx.arc(cx, cy - unit * 0.12, headRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy + unit * 0.22, unit * 0.24, unit * 0.18, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Subtle guidance label
  const fontSize = Math.max(16, Math.round(unit * 0.055));
  ctx.font = `600 ${fontSize}px 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif`;
  ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Your Portrait Photo', cx, cy + unit * 0.31);
  ctx.restore();
}

/**
 * Breaks a string into lines that strictly fit within `maxWidth`.
 * Supports both English and Bangla text, including very long unbroken words.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const normalized = text.trim().replace(/\s+/g, ' ');
  if (!normalized) return [];

  const words = normalized.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  const splitLongWord = (word: string): string[] => {
    const chunks: string[] = [];
    // Use Array.from so Unicode grapheme/surrogate code points aren't torn apart mid-pair
    const chars = Array.from(word);
    let chunk = '';
    for (const ch of chars) {
      const candidate = chunk + ch;
      if (chunk && ctx.measureText(candidate).width > maxWidth) {
        chunks.push(chunk);
        chunk = ch;
      } else {
        chunk = candidate;
      }
    }
    if (chunk) chunks.push(chunk);
    return chunks;
  };

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = '';
    }

    if (ctx.measureText(word).width <= maxWidth) {
      currentLine = word;
    } else {
      const chunks = splitLongWord(word);
      for (let i = 0; i < chunks.length - 1; i++) {
        lines.push(chunks[i]);
      }
      currentLine = chunks[chunks.length - 1] || '';
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Truncates the last visible line cleanly with an ellipsis if text still exceeds maxLines at minFontSize.
 */
function clampLineWithEllipsis(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number
): string {
  const ellipsis = '…';
  if (ctx.measureText(line + ellipsis).width <= maxWidth) {
    return line + ellipsis;
  }
  const chars = Array.from(line);
  while (chars.length > 0 && ctx.measureText(chars.join('') + ellipsis).width > maxWidth) {
    chars.pop();
  }
  return chars.join('').trimEnd() + ellipsis;
}

interface FittedTextLayout {
  fontSize: number;
  lines: string[];
  linePixelHeight: number;
  totalHeight: number;
}

/**
 * Automatically fits text into `maxWidth` and `maxLines` by smoothly stepping down
 * from `targetFontSize` to `minFontSize`, preventing overflow on long Bangla/English names.
 */
function fitTextLayout(
  ctx: CanvasRenderingContext2D,
  text: string,
  field: BannerTextFieldConfig,
  fontFamily: string,
  targetFontSize: number,
  minFontSize: number,
  maxWidth: number
): FittedTextLayout {
  const safeMin = Math.max(12, Math.min(minFontSize, targetFontSize));
  let chosenSize = targetFontSize;
  let chosenLines: string[] = [];

  for (let size = targetFontSize; size >= safeMin; size -= 2) {
    ctx.font = `${field.fontWeight} ${size}px ${fontFamily}`;
    const wrapped = wrapTextLines(ctx, text, maxWidth);
    if (wrapped.length <= field.maxLines) {
      chosenSize = size;
      chosenLines = wrapped;
      break;
    }
    chosenSize = size;
    chosenLines = wrapped;
  }

  // Final pass at chosenSize to enforce strict maxLines + ellipsis cap
  ctx.font = `${field.fontWeight} ${chosenSize}px ${fontFamily}`;
  if (chosenLines.length > field.maxLines) {
    const visible = chosenLines.slice(0, field.maxLines);
    const lastIdx = visible.length - 1;
    visible[lastIdx] = clampLineWithEllipsis(ctx, visible[lastIdx], maxWidth);
    chosenLines = visible;
  }

  const linePixelHeight = chosenSize * field.lineHeight;
  return {
    fontSize: chosenSize,
    lines: chosenLines,
    linePixelHeight,
    totalHeight: chosenLines.length * linePixelHeight,
  };
}

/**
 * Computes the horizontal canvas X anchor taking alignment and bounding box into account.
 */
function resolveTextAnchorX(
  baseX: number,
  maxWidth: number,
  configuredAlign: BannerTextFieldConfig['align'],
  effectiveAlign: BannerTextFieldConfig['align']
): number {
  if (configuredAlign === effectiveAlign) {
    return baseX;
  }
  // Normalize to left edge of the text box, then move to the requested alignment anchor
  let boxLeft = baseX;
  if (configuredAlign === 'center') {
    boxLeft = baseX - maxWidth / 2;
  } else if (configuredAlign === 'right') {
    boxLeft = baseX - maxWidth;
  }

  if (effectiveAlign === 'center') return boxLeft + maxWidth / 2;
  if (effectiveAlign === 'right') return boxLeft + maxWidth;
  return boxLeft;
}

/**
 * Renders the complete personalized banner onto the provided HTML5 canvas at the
 * EXACT natural resolution of `/public/banner.png`.
 */
export function renderPersonalizedBanner(options: RenderBannerOptions): void {
  const {
    canvas,
    bannerImage,
    config,
    userPhoto,
    photoTransform,
    name,
    designation,
    textStyles,
    isExport,
    backgroundFill,
  } = options;

  const width = bannerImage.naturalWidth || config.dimensions.width;
  const height = bannerImage.naturalHeight || config.dimensions.height;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Clear or fill solid backdrop (for JPG export)
  if (backgroundFill) {
    ctx.fillStyle = backgroundFill;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.clearRect(0, 0, width, height);
  }

  // 1. Draw the original fixed banner at exact 1:1 natural resolution without modifying it
  ctx.drawImage(bannerImage, 0, 0, width, height);

  // 2. Render user portrait clipped precisely inside the configured photo frame
  const geom = getScaledFrameGeometry(bannerImage, config);

  if (userPhoto) {
    const photoW = userPhoto instanceof HTMLImageElement ? userPhoto.naturalWidth : userPhoto.width;
    const photoH = userPhoto instanceof HTMLImageElement ? userPhoto.naturalHeight : userPhoto.height;

    if (photoW > 0 && photoH > 0) {
      ctx.save();
      tracePhotoFramePath(ctx, config.photoFrame, geom);
      ctx.clip();

      if (config.photoFrame.fallbackBackground) {
        ctx.fillStyle = config.photoFrame.fallbackBackground;
        ctx.fillRect(geom.x, geom.y, geom.width, geom.height);
      }

      const metrics = computePhotoDrawMetrics(
        photoW,
        photoH,
        geom.width,
        geom.height,
        geom.x,
        geom.y,
        photoTransform
      );

      ctx.drawImage(
        userPhoto,
        metrics.drawX,
        metrics.drawY,
        metrics.drawWidth,
        metrics.drawHeight
      );
      ctx.restore();

      // Optional configured frame border stroke
      if (config.photoFrame.border && config.photoFrame.border.width > 0) {
        ctx.save();
        tracePhotoFramePath(ctx, config.photoFrame, geom);
        ctx.lineWidth = config.photoFrame.border.width * geom.uniformScale;
        ctx.strokeStyle = config.photoFrame.border.color;
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (!isExport) {
    // Live preview only: show subtle silhouette guidance inside the portrait slot
    ctx.save();
    tracePhotoFramePath(ctx, config.photoFrame, geom);
    ctx.clip();
    drawPreviewPhotoHint(ctx, geom);
    ctx.restore();
  }

  // 3. Render Name & Designation (supports English + Bangla with overflow protection)
  const effectiveFontFamily = config.allowUserTextStyleControls
    ? textStyles.fontFamily
    : config.nameText.fontFamily;
  const effectiveScale = config.allowUserTextStyleControls ? textStyles.fontScale : 1;

  const trimmedName = name.trim();
  const trimmedDesignation = designation.trim();

  let nameBottomY = config.nameText.y * geom.scaleY;

  if (trimmedName) {
    const maxWidth = config.nameText.maxWidth * geom.scaleX;
    const targetSize = Math.round(config.nameText.fontSize * geom.uniformScale * effectiveScale);
    const minSize = Math.round(config.nameText.minFontSize * geom.uniformScale);
    const align = config.allowUserTextStyleControls ? textStyles.align : config.nameText.align;
    const color = config.allowUserTextStyleControls ? textStyles.nameColor : config.nameText.color;

    const layout = fitTextLayout(
      ctx,
      trimmedName,
      config.nameText,
      effectiveFontFamily,
      targetSize,
      minSize,
      maxWidth
    );

    const anchorX = resolveTextAnchorX(
      config.nameText.x * geom.scaleX,
      maxWidth,
      config.nameText.align,
      align
    );
    const startY = config.nameText.y * geom.scaleY;

    ctx.save();
    ctx.font = `${config.nameText.fontWeight} ${layout.fontSize}px ${effectiveFontFamily}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';

    if (config.nameText.shadow) {
      ctx.shadowColor = config.nameText.shadow.color;
      ctx.shadowBlur = config.nameText.shadow.blur * geom.uniformScale;
      ctx.shadowOffsetX = config.nameText.shadow.offsetX * geom.uniformScale;
      ctx.shadowOffsetY = config.nameText.shadow.offsetY * geom.uniformScale;
    }

    layout.lines.forEach((line, index) => {
      ctx.fillText(line, anchorX, startY + index * layout.linePixelHeight, maxWidth);
    });
    ctx.restore();

    nameBottomY = startY + layout.totalHeight;
  } else if (!isExport) {
    // Live preview only: subtle placeholder text when Name is empty
    const maxWidth = config.nameText.maxWidth * geom.scaleX;
    const size = Math.round(config.nameText.fontSize * geom.uniformScale * 0.85);
    const align = config.allowUserTextStyleControls ? textStyles.align : config.nameText.align;
    const anchorX = resolveTextAnchorX(
      config.nameText.x * geom.scaleX,
      maxWidth,
      config.nameText.align,
      align
    );
    const startY = config.nameText.y * geom.scaleY;

    ctx.save();
    ctx.font = `${config.nameText.fontWeight} ${size}px ${effectiveFontFamily}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillText('Your Name', anchorX, startY, maxWidth);
    ctx.restore();
    nameBottomY = startY + size * config.nameText.lineHeight;
  }

  if (trimmedDesignation) {
    const maxWidth = config.designationText.maxWidth * geom.scaleX;
    const targetSize = Math.round(
      config.designationText.fontSize * geom.uniformScale * effectiveScale
    );
    const minSize = Math.round(config.designationText.minFontSize * geom.uniformScale);
    const align = config.allowUserTextStyleControls
      ? textStyles.align
      : config.designationText.align;
    const color = config.allowUserTextStyleControls
      ? textStyles.designationColor
      : config.designationText.color;

    const layout = fitTextLayout(
      ctx,
      trimmedDesignation,
      config.designationText,
      effectiveFontFamily,
      targetSize,
      minSize,
      maxWidth
    );

    const anchorX = resolveTextAnchorX(
      config.designationText.x * geom.scaleX,
      maxWidth,
      config.designationText.align,
      align
    );

    const configuredDesigY = config.designationText.y * geom.scaleY;
    const minGap = config.designationText.minGapBelowName * geom.scaleY;
    // Prevent vertical overlap if a long Name wraps to 2 lines
    const startY = trimmedName ? Math.max(configuredDesigY, nameBottomY + minGap) : configuredDesigY;

    ctx.save();
    ctx.font = `${config.designationText.fontWeight} ${layout.fontSize}px ${effectiveFontFamily}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';

    if (config.designationText.shadow) {
      ctx.shadowColor = config.designationText.shadow.color;
      ctx.shadowBlur = config.designationText.shadow.blur * geom.uniformScale;
      ctx.shadowOffsetX = config.designationText.shadow.offsetX * geom.uniformScale;
      ctx.shadowOffsetY = config.designationText.shadow.offsetY * geom.uniformScale;
    }

    layout.lines.forEach((line, index) => {
      ctx.fillText(line, anchorX, startY + index * layout.linePixelHeight, maxWidth);
    });
    ctx.restore();
  } else if (!isExport) {
    // Live preview only: subtle placeholder text when Designation is empty
    const maxWidth = config.designationText.maxWidth * geom.scaleX;
    const size = Math.round(config.designationText.fontSize * geom.uniformScale * 0.9);
    const align = config.allowUserTextStyleControls
      ? textStyles.align
      : config.designationText.align;
    const anchorX = resolveTextAnchorX(
      config.designationText.x * geom.scaleX,
      maxWidth,
      config.designationText.align,
      align
    );
    const configuredDesigY = config.designationText.y * geom.scaleY;
    const minGap = config.designationText.minGapBelowName * geom.scaleY;
    const startY = Math.max(configuredDesigY, nameBottomY + minGap);

    ctx.save();
    ctx.font = `${config.designationText.fontWeight} ${size}px ${effectiveFontFamily}`;
    ctx.fillStyle = 'rgba(191, 219, 254, 0.34)';
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillText('Your Designation', anchorX, startY, maxWidth);
    ctx.restore();
  }
}
