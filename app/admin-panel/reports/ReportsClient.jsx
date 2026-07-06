"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { Flag, ShieldAlert, CheckCircle, Trash2, Calendar, User, Info, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportsClient({ initialReports }) {
  const router = useRouter();
  const [reports, setReports] = useState(initialReports);
  const [processingId, setProcessingId] = useState(null);
  const supabase = createClient();

  const handleDismissReport = async (reportId) => {
    setProcessingId(reportId);
    try {
      const { error } = await supabase
        .from('profile_reports')
        .update({ status: 'resolved' })
        .eq('id', reportId);

      if (error) throw error;

      setReports(reports.filter((r) => r.id !== reportId));
      toast.success('Abuse report dismissed.');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to dismiss report.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleTakeDownAccount = async (report) => {
    if (!confirm(`Are you sure you want to suspend @${report.reported_username} and resolve all related reports?`)) {
      return;
    }

    setProcessingId(report.id);
    try {
      // Step 1: Update the profile status to suspended
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ status: 'suspended' })
        .eq('username', report.reported_username);

      if (profileError) throw profileError;

      // Step 2: Resolve all pending reports for this specific user in bulk
      const { error: reportError } = await supabase
        .from('profile_reports')
        .update({ status: 'resolved' })
        .eq('reported_username', report.reported_username);

      if (reportError) throw reportError;

      // Remove all resolved user reports from current viewport list
      setReports(reports.filter((r) => r.reported_username !== report.reported_username));
      toast.success(`Account @${report.reported_username} has been suspended.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to take down account.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6 flex-1 text-white">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Flag size={22} className="text-red-400" />
          Abuse & Moderation Queue
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Review community reports and suspend violating profiles.
        </p>
      </div>

      {/* Reports Listing */}
      {reports.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-3 mt-6">
          <div className="w-12 h-12 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
            <CheckCircle size={22} />
          </div>
          <h2 className="font-semibold text-slate-200">Queue is Clear</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            There are no pending abuse reports. Good job keeping the community safe!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-700 transition-colors space-y-4"
            >
              {/* Report Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold bg-red-950/60 text-red-400 border border-red-900/20 uppercase tracking-wider">
                      {report.reason}
                    </span>
                    <h3 className="text-sm font-semibold flex items-center gap-1.5 mt-1">
                      <User size={13} className="text-slate-400" />
                      Reported: 
                      <a
                        href={`/${report.reported_username}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-400 hover:underline"
                      >
                        @{report.reported_username}
                      </a>
                    </h3>
                  </div>

                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Calendar size={11} />
                    {new Date(report.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                {/* Details Section */}
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex items-start gap-2">
                  <Info size={13} className="text-slate-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed break-words flex-1">
                    {report.details || 'No details provided.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2 border-t border-slate-800/60">
                <button
                  onClick={() => handleDismissReport(report.id)}
                  disabled={processingId !== null}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white transition-all text-xs font-bold btn-polish"
                >
                  Dismiss Report
                </button>
                <button
                  onClick={() => handleTakeDownAccount(report)}
                  disabled={processingId !== null}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-red-650 hover:bg-red-600 text-white transition-all text-xs font-bold btn-polish"
                >
                  {processingId === report.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <>
                      <ShieldAlert size={13} />
                      Take Down
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
