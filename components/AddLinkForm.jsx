import { PlusCircle, Loader2, Plus, Info } from 'lucide-react';

const TYPE_HINTS = {
  link: 'Opens any URL — website, blog, store, etc.',
  youtube: 'Embeds a YouTube video directly on your profile.',
  spotify: 'Shows a Spotify playlist or track embed.',
  tiktok: 'Embeds a TikTok video player on your profile.',
  soundcloud: 'Embeds a SoundCloud track or playlist player.',
  twitch: 'Embeds a Twitch clip, video, or live channel.',
  twitter: 'Embeds an X / Twitter post on your profile.',
  featured: 'Same as a link but displayed with a border highlight for emphasis.',
};

export default function AddLinkForm({
  newTitle,
  setNewTitle,
  newUrl,
  setNewUrl,
  newType,
  setNewType,
  addingLink,
  onSubmit
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <h2 className="text-base font-bold flex items-center gap-2 mb-4">
        <PlusCircle size={18} className="text-indigo-400" />
        Add New Link
      </h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. My Website"
              disabled={addingLink}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm input-polish disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">URL</label>
            <input
              type="text"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="e.g. mywebsite.com"
              disabled={addingLink}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm input-polish disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Link Type</label>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            disabled={addingLink}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm input-polish disabled:opacity-60"
          >
            <option value="link">Standard Link</option>
            <option value="youtube">YouTube Video</option>
            <option value="spotify">Spotify Playlist</option>
            <option value="tiktok">TikTok Video</option>
            <option value="soundcloud">SoundCloud Track</option>
            <option value="twitch">Twitch Clip / Stream</option>
            <option value="twitter">X / Twitter Post</option>
            <option value="featured">Featured Link</option>
          </select>
          {/* Type hint */}
          <p className="flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
            <Info size={11} className="shrink-0 text-slate-600" />
            {TYPE_HINTS[newType]}
          </p>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={addingLink}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
          >
            {addingLink ? (
              <><Loader2 className="animate-spin" size={15} /> Adding...</>
            ) : (
              <><Plus size={15} /> Add Link</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
