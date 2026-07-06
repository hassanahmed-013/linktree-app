"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { Search, Ban, CheckCircle, ShieldAlert, Loader2, Shield, Award, Crown, Trash2, UserX, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UsersClient({ initialUsers }) {
  const supabase = createClient();
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, verified, banned, admin
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, most_links
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setCurrentUser(data.user);
      }
    });
  }, []);

  // Filter users by search query and status dropdown
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      (u.username || '').toLowerCase().includes(q) ||
      (u.display_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (statusFilter === 'active') {
      return (u.status === 'active' || !u.status) && u.role !== 'super_admin';
    }
    if (statusFilter === 'verified') {
      return u.is_verified;
    }
    if (statusFilter === 'suspended') {
      return u.status === 'suspended';
    }
    if (statusFilter === 'shadow_banned') {
      return u.status === 'shadow_banned';
    }
    if (statusFilter === 'banned') {
      return u.is_banned || u.status === 'suspended';
    }
    if (statusFilter === 'premium') {
      return u.is_premium;
    }
    if (statusFilter === 'admin') {
      return u.role === 'super_admin';
    }
    return true;
  });

  // Sort users based on selected criteria
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.created_at) - new Date(a.created_at);
    }
    if (sortBy === 'oldest') {
      return new Date(a.created_at) - new Date(b.created_at);
    }
    if (sortBy === 'most_links') {
      return (b.total_links || 0) - (a.total_links || 0);
    }
    return 0;
  });

  const handleBanUser = async (user) => {
    if (user.role === 'super_admin') {
      toast.error('You cannot ban a super administrator.');
      return;
    }
    if (!confirm(`Ban @${user.username}? They will not be able to access the platform.`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'suspended', is_banned: true })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(users.map((u) => (u.id === user.id ? { ...u, status: 'suspended', is_banned: true } : u)));
      toast.success(`@${user.username} has been banned.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to ban user.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleUnbanUser = async (user) => {
    if (!confirm(`Unban @${user.username} and restore access?`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'active', is_banned: false })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(users.map((u) => (u.id === user.id ? { ...u, status: 'active', is_banned: false } : u)));
      toast.success(`@${user.username} has been unbanned.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to unban user.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleTogglePremium = async (user) => {
    if (user.role === 'super_admin') {
      toast.error('Admin accounts do not need premium toggles.');
      return;
    }

    const nextPremium = !user.is_premium;
    const label = nextPremium ? 'grant Premium to' : 'remove Premium from';
    if (!confirm(`Are you sure you want to ${label} @${user.username}?`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_premium: nextPremium })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(users.map((u) => (u.id === user.id ? { ...u, is_premium: nextPremium } : u)));
      toast.success(`Premium ${nextPremium ? 'granted to' : 'removed from'} @${user.username}.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to update premium status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.role === 'super_admin') {
      toast.error('You cannot delete a super administrator.');
      return;
    }
    if (currentUser && user.id === currentUser.id) {
      toast.error('You cannot delete your own account.');
      return;
    }
    if (!confirm(`Permanently delete @${user.username}? This cannot be undone.`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase.rpc('admin_delete_user', { target_user_id: user.id });
      if (error) throw error;

      setUsers(users.filter((u) => u.id !== user.id));
      toast.success(`@${user.username} was deleted.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to delete user. Run migration 012 if the RPC is missing.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleStatusChange = async (user, nextStatus) => {
    if (user.role === 'super_admin' && nextStatus !== 'active') {
      toast.error('You cannot suspend or shadow ban another super administrator.');
      return;
    }
    if (!confirm(`Are you sure you want to change @${user.username}'s status to ${nextStatus}?`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          status: nextStatus,
          is_banned: nextStatus === 'suspended' ? true : nextStatus === 'active' ? false : user.is_banned,
        })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(
        users.map((u) =>
          u.id === user.id
            ? {
                ...u,
                status: nextStatus,
                is_banned: nextStatus === 'suspended' ? true : nextStatus === 'active' ? false : u.is_banned,
              }
            : u
        )
      );
      toast.success(`User @${user.username} status updated to ${nextStatus}.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleVerify = async (user) => {
    const nextVerifyStatus = !user.is_verified;
    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: nextVerifyStatus })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(
        users.map((u) => (u.id === user.id ? { ...u, is_verified: nextVerifyStatus } : u))
      );
      toast.success(
        `Verification status of @${user.username} updated to ${
          nextVerifyStatus ? 'Verified' : 'Unverified'
        }.`
      );
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to update verification status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleRole = async (user) => {
    if (currentUser && user.id === currentUser.id) {
      toast.error('You cannot change your own role to prevent self-lockout.');
      return;
    }

    const nextRole = user.role === 'super_admin' ? 'user' : 'super_admin';
    const actionLabel = nextRole === 'super_admin' ? 'promote' : 'demote';
    if (!confirm(`Are you sure you want to ${actionLabel} @${user.username} to ${nextRole === 'super_admin' ? 'Admin' : 'User'}?`)) return;

    setUpdatingUserId(user.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', user.id);

      if (error) throw error;

      setUsers(
        users.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      );
      toast.success(`User @${user.username} was successfully ${actionLabel}d.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || `Failed to ${actionLabel} user.`);
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6 flex-1">
      {/* Header and Summary stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">User Management</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Audit, verify, or suspend creators from the platform.
          </p>
        </div>
        <div className="flex gap-3 text-xs flex-wrap">
          <div className="bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-slate-400 font-semibold">
            Banned: <span className="text-red-400">{users.filter((u) => u.is_banned || u.status === 'suspended').length}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-slate-400 font-semibold">
            Premium: <span className="text-amber-400">{users.filter((u) => u.is_premium).length}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-slate-400 font-semibold">
            Verified: <span className="text-indigo-400">{users.filter((u) => u.is_verified).length}</span>
          </div>
        </div>
      </div>

      {/* Control Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users by email, display name or username..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 input-polish"
          />
        </div>

        {/* Status and Sort Controls */}
        <div className="flex gap-4 flex-wrap md:flex-nowrap">
          <div className="flex items-center gap-2">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white input-polish cursor-pointer"
            >
              <option value="all">All Creators</option>
              <option value="active">Active Only</option>
              <option value="verified">Verified Only</option>
              <option value="suspended">Suspended Only</option>
              <option value="banned">Banned Only</option>
              <option value="shadow_banned">Shadow Banned Only</option>
              <option value="premium">Premium Only</option>
              <option value="admin">Administrators</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white input-polish cursor-pointer"
            >
              <option value="newest">Newest Joined</option>
              <option value="oldest">Oldest Joined</option>
              <option value="most_links">Most Active (Links)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table UI */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 text-slate-400 text-[10px] font-bold tracking-wider uppercase bg-slate-900/50">
                <th className="px-6 py-4">Creator</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Date Joined</th>
                <th className="px-6 py-4 text-center">Total Links</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
              {sortedUsers.length > 0 ? (
                sortedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-850/20 transition-colors">
                    {/* Creator avatar and username */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs uppercase text-slate-400 shrink-0">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full" />
                          ) : (
                            (user.display_name || user.username).slice(0, 2)
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate flex items-center gap-1.5">
                            {user.display_name || user.username}
                            {user.is_verified && (
                              <CheckCircle size={13} className="text-blue-400 shrink-0" fill="currentColor" />
                            )}
                            {user.is_premium && (
                              <Crown size={13} className="text-amber-400 shrink-0" />
                            )}
                          </div>
                          <a
                            href={`/${user.username}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-slate-500 hover:text-indigo-400 transition-colors"
                          >
                            @{user.username}
                          </a>
                        </div>
                      </div>
                    </td>

                    {/* Email address */}
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">{user.email || 'N/A'}</td>

                    {/* Date Joined */}
                    <td className="px-6 py-4 text-xs">
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    {/* Total links */}
                    <td className="px-6 py-4 text-center font-bold text-xs tabular-nums text-indigo-300">
                      {user.total_links}
                    </td>

                    {/* Status badges */}
                    <td className="px-6 py-4 text-center">
                      {user.status === 'suspended' || user.is_banned ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-red-950/60 text-red-400 border border-red-900/30 uppercase tracking-wide">
                          <ShieldAlert size={10} /> Banned
                        </span>
                      ) : user.status === 'shadow_banned' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-950/60 text-amber-400 border border-amber-900/30 uppercase tracking-wide">
                          <Ban size={10} /> Shadow Banned
                        </span>
                      ) : user.role === 'super_admin' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-950/60 text-indigo-400 border border-indigo-900/30 uppercase tracking-wide">
                          <Shield size={10} /> Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-900/30 uppercase tracking-wide">
                          Active
                        </span>
                      )}
                    </td>

                    {/* Actions buttons */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 flex-wrap">
                        {user.role !== 'super_admin' && (
                          <>
                            {user.is_banned || user.status === 'suspended' ? (
                              <button
                                onClick={() => handleUnbanUser(user)}
                                disabled={updatingUserId !== null}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border bg-emerald-950/40 hover:bg-emerald-950/70 text-emerald-400 border-emerald-900/30"
                              >
                                <UserCheck size={12} /> Unban
                              </button>
                            ) : (
                              <button
                                onClick={() => handleBanUser(user)}
                                disabled={updatingUserId !== null}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border bg-red-950/40 hover:bg-red-950/70 text-red-400 border-red-900/30"
                              >
                                <UserX size={12} /> Ban
                              </button>
                            )}

                            <button
                              onClick={() => handleTogglePremium(user)}
                              disabled={updatingUserId !== null}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border ${
                                user.is_premium
                                  ? 'bg-amber-950/40 hover:bg-amber-950/70 text-amber-400 border-amber-900/30'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                              }`}
                            >
                              <Crown size={12} />
                              {user.is_premium ? 'Remove Premium' : 'Grant Premium'}
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => handleToggleVerify(user)}
                          disabled={updatingUserId !== null}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border ${
                            user.is_verified
                              ? 'bg-slate-950 hover:bg-slate-900 text-slate-400 border-slate-800'
                              : 'bg-indigo-650 hover:bg-indigo-600 text-white border-transparent'
                          }`}
                        >
                          {user.is_verified ? 'Remove Check' : 'Verify'}
                        </button>

                        {user.id !== currentUser?.id && (
                          <button
                            onClick={() => handleToggleRole(user)}
                            disabled={updatingUserId !== null}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border ${
                              user.role === 'super_admin'
                                ? 'bg-indigo-950/40 hover:bg-indigo-950/80 text-indigo-400 border-indigo-900/30'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            }`}
                          >
                            {user.role === 'super_admin' ? 'Demote Admin' : 'Make Admin'}
                          </button>
                        )}

                        {user.role !== 'super_admin' && user.id !== currentUser?.id && (
                          <>
                            <div className="inline-flex items-center">
                              <select
                                value={user.status || 'active'}
                                onChange={(e) => handleStatusChange(user, e.target.value)}
                                disabled={updatingUserId !== null}
                                className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-350 hover:text-white input-polish cursor-pointer font-semibold outline-none focus:border-indigo-500 transition-colors"
                              >
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                                <option value="shadow_banned">Shadow Banned</option>
                              </select>
                            </div>

                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={updatingUserId !== null}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold btn-polish transition-colors border bg-red-950/20 hover:bg-red-950/50 text-red-400 border-red-900/20"
                            >
                              {updatingUserId === user.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Trash2 size={12} />
                              )}
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-500 text-sm">
                    No users match the search filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
