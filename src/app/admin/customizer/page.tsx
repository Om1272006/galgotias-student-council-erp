'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  Sliders,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Save,
  Lock,
  Eye,
  Type,
  ListFilter,
  Palette,
  ShieldAlert,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

export default function AdminCustomizerPage() {
  const [activeTab, setActiveTab] = useState<'builder' | 'content' | 'permissions'>('builder');

  // Form Fields State
  const [fields, setFields] = useState<any[]>([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);

  // New Field State
  const [newField, setNewField] = useState({
    name: '',
    label: '',
    type: 'text',
    placeholder: '',
    options: '',
    required: false,
  });

  // Portal Content State
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchFields = async () => {
    try {
      const res = await fetch('/api/admin/form-builder');
      const data = await res.json();
      if (data.success) {
        setFields(data.fields);
      }
    } catch (err) {
      console.error('Failed to load fields:', err);
    } finally {
      setLoadingFields(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  useEffect(() => {
    fetchFields();
    fetchSettings();
  }, []);

  // Add Custom Field
  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formattedOptions =
        newField.type === 'select' && newField.options
          ? JSON.stringify(newField.options.split('\n').map((s) => s.trim()).filter(Boolean))
          : null;

      const res = await fetch('/api/admin/form-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newField.name.trim().toLowerCase().replace(/\s+/g, '_'),
          label: newField.label.trim(),
          type: newField.type,
          placeholder: newField.placeholder.trim() || null,
          options: formattedOptions,
          required: newField.required,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setNewField({ name: '', label: '', type: 'text', placeholder: '', options: '', required: false });
        setShowAddFieldModal(false);
        fetchFields();
        setStatusMsg('Custom form question added successfully.');
        setTimeout(() => setStatusMsg(null), 3500);
      } else {
        alert(data.error || 'Failed to add custom field.');
      }
    } catch (err) {
      console.error('Add field error:', err);
    }
  };

  // Toggle Field Required / Active
  const handleToggleFieldProp = async (field: any, prop: 'required' | 'isActive') => {
    try {
      const res = await fetch('/api/admin/form-builder', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: field.id, [prop]: !field[prop] }),
      });
      if (res.ok) {
        fetchFields();
      }
    } catch (err) {
      console.error('Update field error:', err);
    }
  };

  // Delete Field
  const handleDeleteField = async (field: any) => {
    if (!confirm(`Are you sure you want to remove field "${field.label}"?`)) return;
    try {
      const res = await fetch(`/api/admin/form-builder?id=${field.id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchFields();
      }
    } catch (err) {
      console.error('Delete field error:', err);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMsg('Portal settings and permission locks saved successfully.');
        setTimeout(() => setStatusMsg(null), 3500);
      } else {
        alert(data.error || 'Failed to save settings.');
      }
    } catch (err) {
      console.error('Save settings error:', err);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Form Builder & Portal Customizer"
        subtitle="Dynamic registration form fields, content customizer, and admin feature locks"
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1 max-w-5xl">
        {statusMsg && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{statusMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 text-xs font-bold gap-4">
          <button
            onClick={() => setActiveTab('builder')}
            className={`pb-3 px-1 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'builder'
                ? 'border-[#0E2442] text-[#0E2442]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Type className="w-4 h-4" />
            <span>Dynamic Form Builder</span>
          </button>

          <button
            onClick={() => setActiveTab('content')}
            className={`pb-3 px-1 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'content'
                ? 'border-[#0E2442] text-[#0E2442]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Portal Content & Banners</span>
          </button>

          <button
            onClick={() => setActiveTab('permissions')}
            className={`pb-3 px-1 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'permissions'
                ? 'border-[#0E2442] text-[#0E2442]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Club Head Permission Locks</span>
          </button>
        </div>

        {/* TAB 1: FORM BUILDER */}
        {activeTab === 'builder' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Dynamic Registration Form Questions</h2>
                <p className="text-xs text-slate-500">
                  Configure custom fields and questions. Changes apply immediately to the public form without redeploying code.
                </p>
              </div>

              <button
                onClick={() => setShowAddFieldModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Add Custom Field</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-5 py-3.5">Field Label</th>
                      <th className="px-5 py-3.5">Field Key</th>
                      <th className="px-5 py-3.5">Input Type</th>
                      <th className="px-5 py-3.5">Required</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fields.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-mono font-bold text-slate-400">#{f.order}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {f.label} {f.isDefault && <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-normal ml-1">Core Field</span>}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{f.name}</td>
                        <td className="px-5 py-3.5 font-mono uppercase text-[10px] text-slate-700 font-bold">{f.type}</td>
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => handleToggleFieldProp(f, 'required')}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              f.required ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {f.required ? 'REQUIRED' : 'OPTIONAL'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => handleToggleFieldProp(f, 'isActive')}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              f.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {f.isActive ? 'ACTIVE' : 'DISABLED'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {!f.isDefault && (
                            <button
                              onClick={() => handleDeleteField(f)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete Field"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PORTAL CONTENT */}
        {activeTab === 'content' && (
          <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5 text-xs">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Portal Banner & Visual Content</h2>
                <p className="text-xs text-slate-500">Update public homepage headlines, announcements, and portal descriptions.</p>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-sm"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Save Content</span>
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Announcement Marquee Banner
              </label>
              <input
                type="text"
                value={settings.announcement_banner || ''}
                onChange={(e) => setSettings({ ...settings, announcement_banner: e.target.value })}
                placeholder="e.g. Official Registrations for Session 2026-2027 are Open!"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Hero Main Headline
              </label>
              <input
                type="text"
                value={settings.hero_headline || ''}
                onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
                placeholder="Galgotias Student Council"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Hero Subtitle Description
              </label>
              <textarea
                rows={3}
                value={settings.hero_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>
          </form>
        )}

        {/* TAB 3: PERMISSION LOCKS */}
        {activeTab === 'permissions' && (
          <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-xs">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Admin Feature Lock Matrix</h2>
                <p className="text-xs text-slate-500">Lock or grant capabilities to Club Heads for their society portals.</p>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-sm"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Save Permission Locks</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Allow Club Heads to Edit Member Details</span>
                  <span className="text-slate-500 text-[11px]">When locked, Club Heads cannot modify student credentials.</span>
                </div>
                <select
                  value={settings.allow_head_edit || 'true'}
                  onChange={(e) => setSettings({ ...settings, allow_head_edit: e.target.value })}
                  className="p-2 border rounded-lg bg-white font-bold text-xs"
                >
                  <option value="true">UNLOCKED (Permit Head Edit)</option>
                  <option value="false">LOCKED (Admin Only)</option>
                </select>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Allow Club Heads to Delete Registrations</span>
                  <span className="text-slate-500 text-[11px]">When locked, Club Heads cannot delete student records.</span>
                </div>
                <select
                  value={settings.allow_head_delete || 'true'}
                  onChange={(e) => setSettings({ ...settings, allow_head_delete: e.target.value })}
                  className="p-2 border rounded-lg bg-white font-bold text-xs"
                >
                  <option value="true">UNLOCKED (Permit Head Delete)</option>
                  <option value="false">LOCKED (Admin Only)</option>
                </select>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Allow Club Heads Spot / Offline Additions</span>
                  <span className="text-slate-500 text-[11px]">When locked, Club Heads cannot manually insert registrations.</span>
                </div>
                <select
                  value={settings.allow_head_add || 'true'}
                  onChange={(e) => setSettings({ ...settings, allow_head_add: e.target.value })}
                  className="p-2 border rounded-lg bg-white font-bold text-xs"
                >
                  <option value="true">UNLOCKED (Permit Spot Add)</option>
                  <option value="false">LOCKED (Admin Only)</option>
                </select>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Modal to Add Custom Form Question */}
      {showAddFieldModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setShowAddFieldModal(false)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-xs">
              <h3 className="text-base font-bold text-slate-900 mb-1">Add Dynamic Custom Form Field</h3>
              <p className="text-slate-500 mb-4">Questions added here automatically appear on the public registration page.</p>

              <form onSubmit={handleAddField} className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Field Question Label *</label>
                  <input
                    type="text"
                    value={newField.label}
                    onChange={(e) => {
                      const label = e.target.value;
                      const name = label.toLowerCase().replace(/[^a-z0-9]/g, '_');
                      setNewField({ ...newField, label, name });
                    }}
                    placeholder="e.g. Year of Study or Portfolio URL"
                    required
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Field Key Identifier *</label>
                  <input
                    type="text"
                    value={newField.name}
                    onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                    placeholder="e.g. year_of_study"
                    required
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Input Type</label>
                  <select
                    value={newField.type}
                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white font-bold"
                  >
                    <option value="text">Text Input</option>
                    <option value="number">Number Input</option>
                    <option value="select">Dropdown Options (Select)</option>
                    <option value="textarea">Textarea (Multi-line)</option>
                    <option value="tel">Phone / Mobile</option>
                  </select>
                </div>

                {newField.type === 'select' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Dropdown Options (One per line)</label>
                    <textarea
                      rows={3}
                      value={newField.options}
                      onChange={(e) => setNewField({ ...newField, options: e.target.value })}
                      placeholder="1st Year&#10;2nd Year&#10;3rd Year"
                      className="w-full px-3 py-2 border rounded-lg font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Placeholder Text</label>
                  <input
                    type="text"
                    value={newField.placeholder}
                    onChange={(e) => setNewField({ ...newField, placeholder: e.target.value })}
                    placeholder="e.g. Enter your year of study..."
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newField.required}
                      onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                      className="w-4 h-4 text-[#0E2442] rounded"
                    />
                    <span className="font-bold text-slate-800">Required Field (Student must answer)</span>
                  </label>
                </div>

                <div className="pt-4 border-t flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddFieldModal(false)}
                    className="px-4 py-2 border rounded-lg font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0E2442] text-white font-bold rounded-lg"
                  >
                    Add Question
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
