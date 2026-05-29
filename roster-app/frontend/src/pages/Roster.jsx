import React, { useState, useEffect, useCallback, useRef } from 'react';
import { rosterAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Save, RefreshCw, Filter } from 'lucide-react';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_OF_WEEK = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const SHIFTS = ['', '1', '2', '3', 'G', 'W', 'C', 'L', 'H'];
const EDITABLE_SHIFTS = ['1', '2', '3', 'G'];

const shiftClass = (s) => {
  const map = { '1':'shift-1','2':'shift-2','3':'shift-3','G':'shift-G','W':'shift-W','C':'shift-C','L':'shift-L','H':'shift-H' };
  return map[s] || '';
};

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}
function getDayOfWeek(year, month, day) {
  return new Date(year, month - 1, day).getDay();
}

export default function Roster() {
  const { canEdit } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingChanges, setPendingChanges] = useState({});
  const [filterTeam, setFilterTeam] = useState('');
  const [teams, setTeams] = useState([]);
  const tableRef = useRef(null);

  const daysInMonth = getDaysInMonth(year, month);

  const loadRoster = useCallback(async () => {
    setLoading(true);
    setPendingChanges({});
    try {
      const res = await rosterAPI.get(year, month);
      setData(res.data.data);
      const uniqueTeams = [...new Set(res.data.data.map(e => e.team).filter(Boolean))];
      setTeams(uniqueTeams.sort());
    } catch (err) {
      toast.error('Failed to load roster');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => { loadRoster(); }, [loadRoster]);

  const handleShiftChange = (empDbId, day, value) => {
    if (!canEdit) return;
    setPendingChanges(prev => ({
      ...prev,
      [`${empDbId}_${day}`]: { employee_id: empDbId, day, shift: value }
    }));
    setData(prev => prev.map(emp =>
      emp.id === empDbId
        ? { ...emp, shifts: { ...emp.shifts, [day]: value } }
        : emp
    ));
  };

  const saveChanges = async () => {
    const changes = Object.values(pendingChanges);
    if (!changes.length) { toast('No changes to save'); return; }
    setSaving(true);
    try {
      await rosterAPI.bulkUpdate({ year, month, shifts: changes });
      toast.success(`${changes.length} shift(s) saved!`);
      setPendingChanges({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  };

  const filteredData = filterTeam ? data.filter(e => e.team === filterTeam) : data;
  const pendingCount = Object.keys(pendingChanges).length;

  // Count shifts per day
  const dayCounts = {};
  Array.from({ length: daysInMonth }, (_, i) => i + 1).forEach(day => {
    dayCounts[day] = { '1': 0, '2': 0, '3': 0, 'G': 0 };
    filteredData.forEach(emp => {
      const s = emp.shifts?.[day];
      if (s && dayCounts[day][s] !== undefined) dayCounts[day][s]++;
    });
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Monthly Roster</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {canEdit ? 'Click any cell to change shift' : 'View only — contact an admin to make changes'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {canEdit && pendingCount > 0 && (
            <span className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-1 rounded-full font-medium">
              {pendingCount} unsaved change{pendingCount > 1 ? 's' : ''}
            </span>
          )}
          {canEdit && (
            <button onClick={saveChanges} disabled={saving || !pendingCount} className="btn-primary">
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
          <button onClick={loadRoster} className="btn-secondary">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        {/* Month navigation */}
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-850 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <div className="font-semibold text-gray-900 dark:text-white min-w-[160px] text-center">
            {MONTHS[month - 1]} {year}
          </div>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-850 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Jump to current */}
        <button onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth() + 1); }}
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
          Current month
        </button>

        {/* Team filter */}
        <div className="flex items-center gap-2 ml-auto">
          <Filter size={15} className="text-gray-400" />
          <select value={filterTeam} onChange={e => setFilterTeam(e.target.value)}
            className="input !w-auto text-sm py-1.5">
            <option value="">All Teams</option>
            {teams.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {['1','2','3','G','W','C','L','H'].map(s => (
            <span key={s} className={`px-2 py-0.5 rounded font-medium shift-${s}`}>
              {s === 'G' ? 'G' : s === 'W' ? 'W' : s === 'C' ? 'C' : s === 'L' ? 'L' : s === 'H' ? 'H' : s}
            </span>
          ))}
        </div>
      </div>

      {/* Roster Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        ) : (
          <div className="overflow-auto max-h-[60vh]" ref={tableRef}>
            <table className="roster-table w-full text-sm">
              <thead className="sticky top-0 z-20">
                <tr>
                  <th className="table-th sticky left-0 z-30 min-w-[140px] bg-gray-50 dark:bg-dark-850 border-r border-gray-200 dark:border-gray-700">Name</th>
                  <th className="table-th sticky left-[140px] z-30 min-w-[120px] bg-gray-50 dark:bg-dark-850 border-r border-gray-200 dark:border-gray-700">Team</th>
                  <th className="table-th sticky left-[260px] z-30 min-w-[80px] bg-gray-50 dark:bg-dark-850 border-r border-gray-200 dark:border-gray-700">ID</th>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const dow = getDayOfWeek(year, month, day);
                    const isToday = year === now.getFullYear() && month === now.getMonth() + 1 && day === now.getDate();
                    const isWeekend = dow === 0 || dow === 6;
                    return (
                      <th key={day} className={`table-th text-center min-w-[54px] px-1 ${isToday ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300' : isWeekend ? 'bg-orange-50 dark:bg-orange-900/10' : ''}`}>
                        <div>{day}</div>
                        <div className="font-normal text-gray-400 dark:text-gray-500">{DAYS_OF_WEEK[dow]}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr><td colSpan={daysInMonth + 3} className="text-center py-12 text-gray-400">No employees found</td></tr>
                ) : (
                  filteredData.map(emp => (
                    <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-dark-850/50 transition-colors group">
                      <td className="table-td sticky left-0 z-10 bg-white dark:bg-dark-800 group-hover:bg-gray-50 dark:group-hover:bg-dark-850 font-medium border-r border-gray-200 dark:border-gray-700 max-w-[140px] truncate" title={emp.name}>
                        {emp.name}
                      </td>
                      <td className="table-td sticky left-[140px] z-10 bg-white dark:bg-dark-800 group-hover:bg-gray-50 dark:group-hover:bg-dark-850 text-xs text-gray-500 dark:text-gray-400 border-r border-gray-200 dark:border-gray-700">
                        {emp.team}
                      </td>
                      <td className="table-td sticky left-[260px] z-10 bg-white dark:bg-dark-800 group-hover:bg-gray-50 dark:group-hover:bg-dark-850 text-xs text-gray-500 dark:text-gray-400 border-r border-gray-200 dark:border-gray-700">
                        {emp.employee_id}
                      </td>
                      {Array.from({ length: daysInMonth }, (_, i) => {
                        const day = i + 1;
                        const shift = emp.shifts?.[day] || '';
                        const isPending = !!pendingChanges[`${emp.id}_${day}`];
                        const dow = getDayOfWeek(year, month, day);
                        const isToday = year === now.getFullYear() && month === now.getMonth() + 1 && day === now.getDate();
                        const isWeekend = dow === 0 || dow === 6;
                        return (
                          <td key={day} className={`px-0.5 py-1 text-center border-b border-gray-100 dark:border-gray-700 ${isToday ? 'bg-primary-50 dark:bg-primary-900/20' : isWeekend ? 'bg-orange-50/50 dark:bg-orange-900/5' : ''} ${isPending ? 'ring-1 ring-amber-400 dark:ring-amber-500' : ''}`}>
                            {canEdit ? (
                              <select
                                value={shift}
                                onChange={e => handleShiftChange(emp.id, day, e.target.value)}
                                className={`w-12 text-center text-xs font-semibold rounded px-0 py-1 border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary-400 ${shiftClass(shift) || 'bg-transparent text-gray-400'}`}
                              >
                                {SHIFTS.map(s => <option key={s} value={s}>{s || '—'}</option>)}
                              </select>
                            ) : (
                              <span className={`inline-block w-10 py-0.5 rounded text-xs font-semibold ${shiftClass(shift)}`}>
                                {shift || ''}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
              {/* Footer: daily totals */}
              <tfoot className="sticky bottom-0 z-20 bg-gray-50 dark:bg-dark-850 border-t-2 border-gray-300 dark:border-gray-600">
                {['1','2','3','G'].map(shift => (
                  <tr key={shift}>
                    <td colSpan={3} className="table-th sticky left-0 z-10 bg-gray-50 dark:bg-dark-850 text-xs">
                      <span className={`px-1.5 py-0.5 rounded shift-${shift} font-bold`}>
                        Shift {shift}
                      </span>
                    </td>
                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const day = i + 1;
                      const count = dayCounts[day][shift];
                      return (
                        <td key={day} className="px-0.5 py-1 text-center text-xs font-semibold text-gray-600 dark:text-gray-400">
                          {count > 0 ? count : ''}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Total employees shown */}
      <div className="text-xs text-gray-500 dark:text-gray-400">
        Showing {filteredData.length} of {data.length} employees
      </div>
    </div>
  );
}
