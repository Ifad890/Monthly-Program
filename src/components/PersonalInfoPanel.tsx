import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { BannerConfig, TextAlignment, TextStyleOverrides } from '../types/banner';

interface PersonalInfoPanelProps {
  name: string;
  designation: string;
  onNameChange: (value: string) => void;
  onDesignationChange: (value: string) => void;
  config: BannerConfig;
  textStyles: TextStyleOverrides;
  onTextStylesChange: (next: TextStyleOverrides) => void;
}

export const PersonalInfoPanel: React.FC<PersonalInfoPanelProps> = ({
  name,
  designation,
  onNameChange,
  onDesignationChange,
  config,
  textStyles,
  onTextStylesChange,
}) => {
  const [showTypography, setShowTypography] = useState(false);

  const alignments: ReadonlyArray<{
    value: TextAlignment;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { value: 'left', label: 'Left', Icon: AlignLeft },
    { value: 'center', label: 'Center', Icon: AlignCenter },
    { value: 'right', label: 'Right', Icon: AlignRight },
  ];

  return (
    <section
      aria-labelledby="personal-info-heading"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 id="personal-info-heading" className="text-base font-semibold text-slate-900">
          2. Personal Details
        </h2>
        <span className="text-xs text-slate-500">English &amp; বাংলা</span>
      </div>

      <div className="space-y-4">
        {/* Your Name Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="visitor-name-input" className="text-xs font-semibold text-slate-700">
              Your Name
            </label>
            <span className="text-xs text-slate-400 tabular-nums">
              {name.length}/{config.nameText.maxLength}
            </span>
          </div>
          <div className="relative">
            <input
              id="visitor-name-input"
              type="text"
              value={name}
              maxLength={config.nameText.maxLength}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={config.nameText.placeholder}
              autoComplete="name"
              className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 pr-11 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none transition-colors"
            />
            {name && (
              <button
                type="button"
                onClick={() => onNameChange('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                aria-label="Clear name"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Your Designation Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="visitor-designation-input"
              className="text-xs font-semibold text-slate-700"
            >
              Your Designation
            </label>
            <span className="text-xs text-slate-400 tabular-nums">
              {designation.length}/{config.designationText.maxLength}
            </span>
          </div>
          <div className="relative">
            <input
              id="visitor-designation-input"
              type="text"
              value={designation}
              maxLength={config.designationText.maxLength}
              onChange={(e) => onDesignationChange(e.target.value)}
              placeholder={config.designationText.placeholder}
              autoComplete="organization-title"
              className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 pr-11 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none transition-colors"
            />
            {designation && (
              <button
                type="button"
                onClick={() => onDesignationChange('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                aria-label="Clear designation"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Optional Collapsible Text Styling Controls */}
        {config.allowUserTextStyleControls && (
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowTypography((prev) => !prev)}
              aria-expanded={showTypography}
              className="w-full min-h-[44px] flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Text Style Options</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                  showTypography ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {showTypography && (
              <div className="mt-3 space-y-4 pt-2">
                {/* Font Family */}
                <div>
                  <label
                    htmlFor="banner-font-select"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Font Family
                  </label>
                  <select
                    id="banner-font-select"
                    value={textStyles.fontFamily}
                    onChange={(e) =>
                      onTextStylesChange({ ...textStyles, fontFamily: e.target.value })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none cursor-pointer"
                  >
                    {config.fontPresets.map((preset) => (
                      <option key={preset.id} value={preset.fontFamily}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Text Size Multiplier */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="text-size-scale"
                      className="text-xs font-medium text-slate-600"
                    >
                      Text Size
                    </label>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {Math.round(textStyles.fontScale * 100)}%
                    </span>
                  </div>
                  <input
                    id="text-size-scale"
                    type="range"
                    min={0.8}
                    max={1.25}
                    step={0.05}
                    value={textStyles.fontScale}
                    onChange={(e) =>
                      onTextStylesChange({
                        ...textStyles,
                        fontScale: parseFloat(e.target.value),
                      })
                    }
                    className="studio-slider"
                  />
                </div>

                {/* Alignment Segmented Control */}
                <div>
                  <span className="block text-xs font-medium text-slate-600 mb-1.5">Alignment</span>
                  <div
                    role="group"
                    aria-label="Text alignment"
                    className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100"
                  >
                    {alignments.map(({ value, label, Icon }) => {
                      const active = textStyles.align === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => onTextStylesChange({ ...textStyles, align: value })}
                          aria-pressed={active}
                          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white text-blue-700 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Designation Text Colors */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="name-color-picker"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Name Color
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {config.textColorPresets.map((swatch) => {
                        const selected =
                          textStyles.nameColor.toLowerCase() === swatch.value.toLowerCase();
                        return (
                          <button
                            key={`name-${swatch.value}`}
                            type="button"
                            onClick={() =>
                              onTextStylesChange({ ...textStyles, nameColor: swatch.value })
                            }
                            aria-label={`Set name color to ${swatch.label}`}
                            title={swatch.label}
                            className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                              selected
                                ? 'border-blue-600 ring-2 ring-blue-600/30 scale-105'
                                : 'border-slate-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch.value }}
                          />
                        );
                      })}
                      <input
                        id="name-color-picker"
                        type="color"
                        value={textStyles.nameColor}
                        onChange={(e) =>
                          onTextStylesChange({ ...textStyles, nameColor: e.target.value })
                        }
                        aria-label="Custom name color"
                        className="w-7 h-7 rounded-full border border-slate-300 bg-white cursor-pointer p-0.5"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="designation-color-picker"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Designation Color
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {config.textColorPresets.map((swatch) => {
                        const selected =
                          textStyles.designationColor.toLowerCase() === swatch.value.toLowerCase();
                        return (
                          <button
                            key={`desig-${swatch.value}`}
                            type="button"
                            onClick={() =>
                              onTextStylesChange({
                                ...textStyles,
                                designationColor: swatch.value,
                              })
                            }
                            aria-label={`Set designation color to ${swatch.label}`}
                            title={swatch.label}
                            className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                              selected
                                ? 'border-blue-600 ring-2 ring-blue-600/30 scale-105'
                                : 'border-slate-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch.value }}
                          />
                        );
                      })}
                      <input
                        id="designation-color-picker"
                        type="color"
                        value={textStyles.designationColor}
                        onChange={(e) =>
                          onTextStylesChange({
                            ...textStyles,
                            designationColor: e.target.value,
                          })
                        }
                        aria-label="Custom designation color"
                        className="w-7 h-7 rounded-full border border-slate-300 bg-white cursor-pointer p-0.5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
