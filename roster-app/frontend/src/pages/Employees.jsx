import React, { useState, useEffect, useCallback } from 'react';
import { employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X, Save, Users } from 'lucide-react';

const EMPTY = { employee_id:'', name:'', contact_number:'', email:'', team:'', role:'' };
const TEAMS = ['Batch Lead','Batch Team','Batch Team New','Adhoc','Adhoc O','InciGuard Team','Team Lead','Other'];

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-850 text-gray-500"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default function Employees() {
  const { canEdit } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeAPI.getAll({ search, team: filterTeam });
      setEmployees(res.data.data);
    } catch { toast.error('Failed to load employees'); }
    finally { setLoading(false); }
  }, [search, filterTeam]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd = () => { setEditEmp(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (emp) => { setEditEmp(emp); setForm({ employee_id: emp.employee_id, name: emp.name, contact_number: emp.contact_number || '', email: emp.email || '', team: emp.team || '', role: emp.role || '' }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.employee_id || !form.name) return toast.error('Employee ID and Name are required');
    setSaving(true);
    try {
      if (editEmp) {
        await employeeAPI.update(editEmp.id, form);
        toast.success('Employee updated');
      } else {
        await employeeAPI.create(form);
        toast.success('Employee added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await employeeAPI.delete(id);
      toast.success('Employee deleted');
      setDeleteConfirm(null);
      load();
    } catch { toast.error('Delete failed'); }
  };

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Employees</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{employees.length} employee{employees.length !== 1 ? 's' : ''}</p>
        </div>
        {canEdit && (
          <button onClick={openAdd} className="btn-primary">
            <Plus size={17} /> Add Employee
          </button>
        )}
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search name, ID, email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input !w-auto" value={filterTeam} onChange={e => setFilterTeam(e.target.value)}>
          <option value="">All Teams</option>
          {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {['Employee ID','Name','Team','Role','Contact','Email', canEdit ? 'Actions' : ''].filter(Boolean).map(h => (
                  <th key={h} className="table-th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto" />
                </td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">
                  <Users size={36} className="mx-auto mb-2 opacity-40" />
                  <p>No employees found</p>
                </td></tr>
              ) : employees.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-dark-850 transition-colors">
                  <td className="table-td font-mono text-xs">{emp.employee_id}</td>
                  <td className="table-td font-medium">{emp.name}</td>
                  <td className="table-td">
                    <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">{emp.team || '—'}</span>
                  </td>
                  <td className="table-td text-sm text-gray-500 dark:text-gray-400">{emp.role || '—'}</td>
                  <td className="table-td text-sm">{emp.contact_number || '—'}</td>
                  <td className="table-td text-sm text-gray-500">{emp.email || '—'}</td>
                  {canEdit && (
                    <td className="table-td">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(emp)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeleteConfirm(emp)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal title={editEmp ? 'Edit Employee' : 'Add Employee'} onClose={() => setModalOpen(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Employee ID *</label>
                <input className="input" placeholder="e.g. 1035401" value={form.employee_id} onChange={f('employee_id')} disabled={!!editEmp} />
              </div>
              <div>
                <label className="label">Full Name *</label>
                <input className="input" placeholder="Full name" value={form.name} onChange={f('name')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Team</label>
                <select className="input" value={form.team} onChange={f('team')}>
                  <option value="">Select team</option>
                  {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Role / Designation</label>
                <input className="input" placeholder="e.g. Batch Lead" value={form.role} onChange={f('role')} />
              </div>
            </div>
            <div>
              <label className="label">Contact Number</label>
              <input className="input" placeholder="+91-XXXXXXXXXX" value={form.contact_number} onChange={f('contact_number')} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={f('email')} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                <Save size={16} />{saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <Modal title="Delete Employee" onClose={() => setDeleteConfirm(null)}>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This will also remove all their roster entries.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm.id)} className="btn-danger">
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
