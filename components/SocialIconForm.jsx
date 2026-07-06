import { Share2, Check, Plus, X, Loader2 } from 'lucide-react';

export default function SocialIconForm({
  socialLinks,
  editingSocialPlatform,
  setEditingSocialPlatform,
  socialInputUrl,
  setSocialInputUrl,
  savingSocial,
  onSaveSocial,
  onDeleteSocial
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Share2 size={20} className="text-indigo-400" />
          Social Links Manager
        </h2>
        <p className="text-xs text-slate-400 mt-1">Configure profile links for instant-access social platform icons.</p>
      </div>

      <div className="space-y-4">
        {['instagram', 'github', 'linkedin', 'twitter', 'youtube'].map((platform) => {
          const saved = socialLinks.find(s => s.platform.toLowerCase() === platform);

          return (
            <div
              key={platform}
              className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <span className="capitalize font-semibold text-slate-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-550 inline-block"></span>
                  {platform}
                </span>
                {saved && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 text-green-455 border border-green-900/50 font-semibold flex items-center gap-1">
                    <Check size={10} /> Active
                  </span>
                )}
              </div>

              <div className="flex-1 max-w-md sm:text-right">
                {editingSocialPlatform === platform ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={socialInputUrl}
                      onChange={(e) => setSocialInputUrl(e.target.value)}
                      placeholder={`https://${platform}.com/yourhandle`}
                      disabled={savingSocial}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-650 input-polish disabled:opacity-60"
                    />
                    <button
                      onClick={() => onSaveSocial(platform)}
                      disabled={savingSocial}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold shrink-0 btn-polish disabled:opacity-50"
                    >
                      {savingSocial ? (
                        <>
                          <Loader2 className="animate-spin" size={12} />
                          Saving...
                        </>
                      ) : (
                        'Save'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocialPlatform(null);
                        setSocialInputUrl('');
                      }}
                      disabled={savingSocial}
                      className="p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 rounded-lg shrink-0 btn-polish disabled:opacity-50"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center sm:justify-end gap-2">
                    {saved ? (
                      <>
                        <span className="text-xs text-slate-500 truncate max-w-[160px] sm:max-w-[200px]">
                          {saved.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSocialPlatform(platform);
                            setSocialInputUrl(saved.url);
                          }}
                          className="p-1 text-xs font-semibold text-indigo-400 hover:underline btn-polish"
                        >
                          Edit
                        </button>
                        <span className="text-slate-700">|</span>
                        <button
                          type="button"
                          onClick={() => onDeleteSocial(saved.id, platform)}
                          className="p-1 text-xs font-semibold text-red-400 hover:underline btn-polish"
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSocialPlatform(platform);
                          setSocialInputUrl('');
                        }}
                        className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-300 btn-polish"
                      >
                        <Plus size={12} /> Add Link
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
