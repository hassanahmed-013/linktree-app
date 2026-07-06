import { Loader2 } from 'lucide-react';

export default function MarketingLoading({ label = 'Loading...' }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-4">
      <Loader2 className="animate-spin text-purple-500" size={40} />
      <p className="text-slate-400 text-sm">{label}</p>
    </div>
  );
}
