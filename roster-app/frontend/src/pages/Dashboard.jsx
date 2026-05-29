import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Phone, CalendarDays, TrendingUp, Shield, Clock } from 'lucide-react';

const SHIFT_COLORS = {
  '1': 'bg-blue-500',
  '2': 'bg-green-500',
  '3': 'bg-purple-500',
  'G': 'bg-amber-500',
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get().then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
    </div>
  );

  const shiftMap = {};
  data?.shiftCounts?.forEach(s => { shiftMap[s.shift] = s.count; });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Welcome back, <span className="font-semibold capitalize text-primary-600">{user?.username}</span>!
            {user?.is_edit_authorized && (
              <span className="ml-2 inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-xs">
                <Shield size={12} /> Edit Access
              </span>
            )}
          </p>
        </div>
        <div className="text-right text-sm text-gray-500 dark:text-gray-400">
          <div className="font-semibold text-gray-900 dark:text-white">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <div>{MONTHS[data?.currentMonth?.month - 1]} {data?.currentMonth?.year}</div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: data?.totalEmployees || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Total Contacts', value: data?.totalContacts || 0, icon: Phone, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'On Shift 1 (Month)', value: shiftMap['1'] || 0, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { label: 'On G-Shift (Month)', value: shiftMap['G'] || 0, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon size={22} className={color} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Shift Summary */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <CalendarDays size={18} className="text-primary-600" />
            {MONTHS[data?.currentMonth?.month - 1]} {data?.currentMonth?.year} — Shift Totals
          </h2>
          <div className="space-y-3">
            {['1','2','3','G'].map(shift => {
              const count = shiftMap[shift] || 0;
              const total = Object.values(shiftMap).reduce((a, b) => a + b, 0) || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={shift}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {shift === 'G' ? 'G Shift' : `Shift ${shift}`}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">{count} entries ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                    <div className={`h-2 rounded-full ${SHIFT_COLORS[shift]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Today's shifts */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock size={18} className="text-primary-600" />
            Today's Shift Summary — Day {new Date().getDate()}
          </h2>
          {!data?.todayShifts?.length ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-500">
              <CalendarDays size={36} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No shifts recorded for today</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {data.todayShifts.map(s => (
                <div key={s.shift} className={`rounded-lg p-4 shift-${s.shift} flex items-center justify-between`}>
                  <span className="font-semibold">{s.shift === 'G' ? 'G Shift' : `Shift ${s.shift}`}</span>
                  <span className="text-2xl font-bold">{s.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team overview */}
        <div className="card lg:col-span-2">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Users size={18} className="text-primary-600" />
            Team Overview
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th rounded-tl-lg">Team</th>
                  <th className="table-th">Headcount</th>
                  <th className="table-th rounded-tr-lg">Share</th>
                </tr>
              </thead>
              <tbody>
                {data?.teamStats?.map((t, i) => {
                  const total = data.teamStats.reduce((s, r) => s + r.count, 0);
                  return (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-dark-850 transition-colors">
                      <td className="table-td font-medium">{t.team || 'Unassigned'}</td>
                      <td className="table-td">{t.count}</td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                            <div className="h-1.5 bg-primary-500 rounded-full" style={{ width: `${Math.round((t.count/total)*100)}%` }} />
                          </div>
                          <span className="text-xs text-gray-500">{Math.round((t.count/total)*100)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
