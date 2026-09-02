// client/src/components/board/BoardCustomizationPanel.jsx
import { useEffect } from 'react';
import {
  BACKGROUND_TYPES,
  BACKGROUND_PATTERNS,
  PRESET_COLORS,
  getBoardBackgroundCss,
  getPatternOverlayStyle,
} from '../../utils/boardTheme';

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      <div className="flex items-center gap-2 mb-2">
        <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-gray-200 shrink-0 shadow-sm">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute -top-1 -left-1 w-12 h-12 cursor-pointer"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-gray-700
                     focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESET_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            title={hex}
            className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
              value.toLowerCase() === hex.toLowerCase() ? 'ring-2 ring-offset-1 ring-blue-500' : 'border-black/10'
            }`}
            style={{ background: hex }}
          />
        ))}
      </div>
    </div>
  );
}

export default function BoardCustomizationPanel({ open, onClose, customization, setField, reset, save, saving, isDirty }) {
  // Lock body scroll while the sheet/panel is open (mostly matters on mobile).
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const previewBackground = getBoardBackgroundCss(customization);
  const previewPattern = getPatternOverlayStyle(customization.backgroundPattern);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Panel: bottom sheet on mobile, side panel on sm+ */}
      <div
        className={`fixed z-50 bg-white shadow-2xl flex flex-col
                    inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl
                    sm:inset-y-0 sm:top-0 sm:right-0 sm:left-auto sm:bottom-auto
                    sm:h-full sm:max-h-full sm:w-96 sm:rounded-none sm:rounded-l-2xl
                    transition-transform duration-300 ease-out
                    ${open ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-y-0 sm:translate-x-full'}`}
      >
        {/* Drag handle (mobile) */}
        <div className="sm:hidden flex justify-center pt-2">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
          <h2 className="font-bold text-gray-800 text-sm">Customize board</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg p-1.5 transition-colors">
            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {/* Live preview */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1.5">Live preview</p>
            <div className="relative rounded-xl overflow-hidden h-28 shadow-inner" style={{ background: previewBackground }}>
              {previewPattern && <div className="absolute inset-0" style={previewPattern} />}
              <div className="relative flex gap-2 p-3 h-full items-start">
                <div className="w-20 rounded-lg p-2 shadow" style={{ background: customization.listColor }}>
                  <div className="rounded-md px-2 py-2 text-[10px] font-medium shadow-sm"
                    style={{ background: customization.cardColor, color: customization.textColor }}>
                    Card
                  </div>
                </div>
                <div className="w-20 rounded-lg p-2 shadow" style={{ background: customization.listColor }}>
                  <div className="rounded-md px-2 py-2 text-[10px] font-medium shadow-sm"
                    style={{ background: customization.cardColor, color: customization.textColor }}>
                    Card
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Background type */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1.5">Background</p>
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {BACKGROUND_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setField('backgroundType', t.value)}
                  className={`text-xs font-medium py-1.5 rounded-lg transition-colors ${
                    customization.backgroundType === t.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {customization.backgroundType === 'solid' && (
              <ColorField label="Background color" value={customization.backgroundColor} onChange={(v) => setField('backgroundColor', v)} />
            )}

            {customization.backgroundType === 'gradient' && (
              <div className="space-y-3">
                <ColorField label="Start color" value={customization.backgroundColor} onChange={(v) => setField('backgroundColor', v)} />
                <ColorField label="End color" value={customization.backgroundSecondaryColor} onChange={(v) => setField('backgroundSecondaryColor', v)} />
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Direction — {customization.backgroundGradientAngle}°
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={customization.backgroundGradientAngle}
                    onChange={(e) => setField('backgroundGradientAngle', Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>
            )}

            {customization.backgroundType === 'pattern' && (
              <div className="space-y-3">
                <ColorField label="Base color" value={customization.backgroundColor} onChange={(v) => setField('backgroundColor', v)} />
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Pattern</label>
                  <div className="grid grid-cols-3 gap-2">
                    {BACKGROUND_PATTERNS.map((p) => {
                      const patternStyle = getPatternOverlayStyle(p.value);
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setField('backgroundPattern', p.value)}
                          className={`relative h-12 rounded-lg overflow-hidden bg-gray-600 border-2 transition-colors ${
                            customization.backgroundPattern === p.value ? 'border-blue-500' : 'border-transparent'
                          }`}
                          title={p.label}
                        >
                          {patternStyle && <div className="absolute inset-0" style={patternStyle} />}
                          <span className="absolute bottom-0.5 inset-x-0 text-[9px] text-white/90 font-medium">{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <hr className="border-gray-100" />

          {/* Element colors */}
          <ColorField label="List color" value={customization.listColor} onChange={(v) => setField('listColor', v)} />
          <ColorField label="Card color" value={customization.cardColor} onChange={(v) => setField('cardColor', v)} />
          <ColorField label="Text color" value={customization.textColor} onChange={(v) => setField('textColor', v)} />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 shrink-0">
          <button
            type="button"
            onClick={reset}
            className="text-xs font-medium text-gray-500 hover:text-gray-800 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Reset to default
          </button>
          <div className="flex-1" />
          <button
            type="button"
            disabled={!isDirty || saving}
            onClick={save}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50
                       disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            {saving && <span className="w-3 h-3 border-2 border-white/70 border-t-transparent rounded-full animate-spin" />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </>
  );
}
