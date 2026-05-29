import React, { useState, useEffect, useCallback } from 'react';
import { contactAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X, Save, Phone } from 'lucide-react';

const EMPTY = { contact_person_name: '', contact_number: '', team: '', designation: '', email: '' };
const TEAMS = ['Batch Lead','Batch Team','Batch Team New','Adhoc','Adhoc O','InciGuard Team','Team Lead','Management','Other'];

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

export default function Contacts() {
  const { canEdit } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactAPI.getAll({ search, team: filterTeam });
      setContacts(res.data.data);
    } catch { toast.error('Failed to load contacts'); }
    finally { setLoading(false); }
  }, [search, filterTeam]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd = () => { setEditContact(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (c) => { setEditContact(c); setForm({ contact_person_name: c.contact_person_name, contact_number: c.contact_number, team: c.team || '', designation: c.designation || '', email: c.email || '' }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.contact_person_name || !form.contact_number) return toast.error('Name and contact number required');
    setSaving(true);
    try {
      if (editContact) { await contactAPI.update(editContact.id, form); toast.success('Contact updated'); }
      else { await contactAPI.create(form); toast.success('Contact added'); }
      setModalOpen(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await contactAPI.delete(id); toast.success('Contact deleted'); setDeleteConfirm(null); load(); }
    catch { toast.error('Delete failed'); }
  };

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contacts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Permanent contact directory — {contacts.length} contacts</p>
        </div>
        {canEdit && (
          <button onClick={openAdd} className="btn-primary">
            <Plus size={17} /> Add Contact
          </button>
        )}
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search name, number, designation..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input !w-auto" value={filterTeam} onChange={e => setFilterTeam(e.target.value)}>
          <option value="">All Teams</option>
          {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Card grid view */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>
      ) : contacts.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <Phone size={40} className="mx-auto mb-2 opacity-40" />
          <p className="text-lg font-medium">No contacts found</p>
          {canEdit && <button onClick={openAdd} className="btn-primary mx-auto mt-4"><Plus size={16} />Add First Contact</button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {contacts.map(c => (
            <div key={c.id} className="card hover:shadow-md transition-shadow flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-sm flex-shrink-0">
                  {c.contact_person_name[0]?.toUpperCase()}
                </div>
                {canEdit && (
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteConfirm(c)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 size={14} /></button>
                  </div>
                )}
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">{c.contact_person_name}</div>
                {c.designation && <div className="text-xs text-gray-500 dark:text-gray-400">{c.designation}</div>}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone size={13} className="text-primary-500 flex-shrink-0" />
                <a href={`tel:${c.contact_number}`} className="text-primary-600 dark:text-primary-400 hover:underline">{c.contact_number}</a>
              </div>
              {c.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{c.email}</div>}
              {c.team && (
                <span className="self-start text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{c.team}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <Modal title={editContact ? 'Edit Contact' : 'Add Contact'} onClose={() => setModalOpen(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">Contact Person Name *</label>
              <input className="input" placeholder="Full name" value={form.contact_person_name} onChange={f('contact_person_name')} />
            </div>
            <div>
              <label className="label">Contact Number *</label>
              <input className="input" placeholder="+91-XXXXXXXXXX" value={form.contact_number} onChange={f('contact_number')} />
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
                <label className="label">Designation</label>
                <input className="input" placeholder="e.g. Team Lead" value={form.designation} onChange={f('designation')} />
              </div>
            </div>
            <div>
              <label className="label">Email (optional)</label>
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

      {deleteConfirm && (
        <Modal title="Delete Contact" onClose={() => setDeleteConfirm(null)}>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Delete <strong>{deleteConfirm.contact_person_name}</strong>?
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm.id)} className="btn-danger">
              <Trash2 size={16} />Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
