import { Palette, Upload, Loader2 } from 'lucide-react';

export default function ThemePicker({
  theme,
  buttonStyle,
  onThemeChange,
  onButtonStyleChange,
  THEMES,
  avatarUrl,
  profile,
  uploadingAvatar,
  onAvatarUpload
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-8">
      {/* Profile Meta Quick Edit */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
        <div className="relative group">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xl font-bold uppercase">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              profile.display_name ? profile.display_name.slice(0, 2) : profile.username.slice(0, 2)
            )}
          </div>
          {uploadingAvatar && (
            <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center">
              <Loader2 className="animate-spin text-indigo-400" size={20} />
            </div>
          )}
        </div>
        <div className="text-center sm:text-left space-y-1">
          <h3 className="font-semibold text-sm">Quick Avatar Update</h3>
          <p className="text-xs text-slate-500">Update the photo displayed on your profile page.</p>
          <label className="inline-flex items-center gap-1.5 cursor-pointer bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg btn-polish mt-2">
            <Upload size={12} />
            <span>Upload Avatar</span>
            <input type="file" className="hidden" accept="image/*" onChange={onAvatarUpload} disabled={uploadingAvatar} />
          </label>
        </div>
      </div>

      {/* Theme Selector */}
      <div>
        <h3 className="text-base font-bold flex items-center gap-2 mb-3">
          <Palette size={18} className="text-indigo-400" />
          Select Profile Theme
        </h3>
        <p className="text-xs text-slate-400 mb-4">Choose a background color and font combination for your public page.</p>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Object.entries(THEMES).map(([themeKey, values]) => (
            <button
              key={themeKey}
              onClick={() => onThemeChange(themeKey)}
              className={`flex flex-col items-center justify-between p-3 rounded-xl border text-center btn-polish ${
                theme === themeKey ? 'border-indigo-500 bg-slate-800 scale-105 shadow-md' : 'border-slate-800 bg-slate-950 hover:bg-slate-900'
              }`}
            >
              <div
                className="w-full aspect-[2/3] rounded-lg p-2 flex flex-col items-center justify-between shadow-inner mb-2"
                style={{ background: values.bg }}
              >
                <div className="w-5 h-5 rounded-full bg-slate-400/20"></div>
                <div className="w-full space-y-1">
                  <div className="w-full h-2 rounded" style={{ backgroundColor: values.button }}></div>
                  <div className="w-full h-2 rounded" style={{ backgroundColor: values.button }}></div>
                </div>
              </div>
              <span className="text-xs font-semibold capitalize text-slate-300">{themeKey}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Button Style Selector */}
      <div className="pt-4 border-t border-slate-800">
        <h3 className="text-base font-bold mb-3">Button Style</h3>
        <p className="text-xs text-slate-400 mb-4">Choose the shape of link cards rendered on your profile page.</p>
        
        <div className="grid grid-cols-3 gap-3">
          {[
            { key: 'rounded', name: 'Rounded Corners', preview: 'rounded-full' },
            { key: 'soft', name: 'Soft Edge', preview: 'rounded-xl' },
            { key: 'square', name: 'Square Edge', preview: 'rounded-none' }
          ].map((styleOpt) => (
            <button
              key={styleOpt.key}
              onClick={() => onButtonStyleChange(styleOpt.key)}
              className={`p-4 rounded-xl border text-center btn-polish ${
                buttonStyle === styleOpt.key ? 'border-indigo-500 bg-slate-800' : 'border-slate-800 bg-slate-950 hover:bg-slate-900'
              }`}
            >
              <div
                className={`w-full py-2.5 mx-auto bg-indigo-650 text-white text-[10px] font-bold ${styleOpt.preview} select-none`}
              >
                Button Style
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-3">{styleOpt.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
