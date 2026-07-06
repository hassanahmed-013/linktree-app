import { Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-4">
      <Loader2 className="animate-spin text-indigo-400" size={40} />
      <p className="text-slate-400 text-sm">Loading your dashboard...</p>
      <p className="text-slate-600 text-xs">First load in dev mode can take a few seconds</p>
    </div>
  );
}
