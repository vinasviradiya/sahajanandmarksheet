import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { MapPin, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Branch } from '../../types/database';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminBranchesPage: React.FC = () => {
  const { branches, refresh } = useOutletContext<StaffOutletContext>();
  const [editing, setEditing] = useState<Branch | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing) return;
    await supabase
      .from('branches')
      .update({
        name: editing.name,
        address: editing.address,
        phone: editing.phone,
        whatsapp_url: editing.whatsapp_url,
        maps_url: editing.maps_url,
        is_active: editing.is_active,
      })
      .eq('id', editing.id);

    setEditing(null);
    setMsg('Branch details updated.');
    await refresh();
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          {msg}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {branches.map((b) => (
          <div key={b.id} className="card-surface p-5 space-y-3 flex flex-col justify-between">
            <div>
              <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-bold text-academy-navy">
                Branch {b.branch_number}
              </span>
              <h3 className="mt-2 font-extrabold text-academy-navy">{b.name}</h3>
              <p className="mt-1 text-xs text-slate-600">{b.address}</p>
              <p className="mt-2 text-xs font-semibold text-slate-800">{b.phone}</p>
            </div>
            <button type="button" onClick={() => setEditing(b)} className="btn-outline text-xs">
              <MapPin className="h-3.5 w-3.5" />
              Edit Branch
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="card-surface p-6 max-w-2xl space-y-4">
          <h3 className="text-lg font-extrabold text-academy-navy">
            Edit Branch {editing.branch_number}
          </h3>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Branch Name</label>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Address</label>
            <textarea
              rows={2}
              value={editing.address}
              onChange={(e) => setEditing({ ...editing, address: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Phone</label>
              <input
                type="text"
                value={editing.phone}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Google Maps URL</label>
              <input
                type="url"
                value={editing.maps_url}
                onChange={(e) => setEditing({ ...editing, maps_url: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-green">
              <Save className="h-4 w-4" />
              Save Changes
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
