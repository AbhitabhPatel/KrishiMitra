
import React, { useState } from 'react';
import {
  Users,
  Plus,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useFarmData } from '../contexts/FarmDataContext';

export const FamilyModePage: React.FC = () => {
  const { t } = useLanguage();
  const { familyMembers, addFamilyMember } = useFarmData();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Son');
  const [mobile, setMobile] = useState('');
  const [canViewFarm, setCanViewFarm] = useState(false);
  const [canManageFarm, setCanManageFarm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setName('');
    setRelationship('Son');
    setMobile('');
    setCanViewFarm(false);
    setCanManageFarm(false);
    setError('');
  };

  const handleAddMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !relationship.trim()) {
      setError('Name and relationship are required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await addFamilyMember({
        name: name.trim(),
        relationship,
        mobile: mobile.trim() || null,
        role:'family_memeber',
        canViewFarm,
        canManageFarm,
      });

      resetForm();
      setShowAddModal(false);
    } catch (err) {
      console.error('Failed to add family member:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to add family member. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const sendWhatsApp = (
    memberName: string,
    phoneNumber: string | null | undefined
  ) => {
    if (!phoneNumber) return;

    const message = `Namaste ${memberName}, you have been added to the KrishiMitra family farm.`;
    const digits = phoneNumber.replace(/\D/g, '');

    window.open(
      `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 p-5 text-white shadow-xl sm:p-6">
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-100">
              Cooperative Family Farm Management
            </span>

            <h1 className="text-xl font-black sm:text-2xl lg:text-3xl">
              {t('family_mode')} (पारिवारिक साझा खेती)
            </h1>

            <p className="max-w-xl text-xs text-emerald-100 sm:text-sm">
              Keep your household aligned by sharing farm access and
              responsibilities with family members and farm partners.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 self-start rounded-2xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-stone-950 shadow-lg transition-transform hover:scale-105 hover:bg-amber-300 sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Family Member</span>
          </button>
        </div>
      </div>

      {/* Family members */}
      {familyMembers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-stone-700 dark:bg-stone-900">
          <Users className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
          <h2 className="text-base font-bold text-stone-800 dark:text-stone-100">
            No family members added yet
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Add a family member or farm partner to manage shared farm access.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500"
          >
            Add First Member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {familyMembers.map((member) => (
            <div
              key={member.id}
              className="space-y-4 rounded-3xl border border-stone-200 bg-white p-5 text-xs shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                      {member.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-stone-400">
                      {member.relationship}
                    </span>
                  </div>
                </div>

                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Family Member
                </span>
              </div>

              {member.mobile && (
                <div className="flex items-center gap-2 text-stone-600 dark:text-stone-400">
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{member.mobile}</span>
                </div>
              )}

              <div className="space-y-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  Farm Permissions
                </span>

                <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      member.canViewFarm
                        ? 'text-emerald-500'
                        : 'text-stone-300'
                    }`}
                  />
                  <span>
                    {member.canViewFarm
                      ? 'Can view farm data'
                      : 'No farm viewing access'}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                  <ShieldCheck
                    className={`h-3.5 w-3.5 ${
                      member.canManageFarm
                        ? 'text-emerald-500'
                        : 'text-stone-300'
                    }`}
                  />
                  <span>
                    {member.canManageFarm
                      ? 'Can manage farm'
                      : 'No farm management access'}
                  </span>
                </div>
              </div>

              {member.mobile && (
                <button
                  type="button"
                  onClick={() => sendWhatsApp(member.name, member.mobile)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2 text-xs font-bold text-stone-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-emerald-950/40"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Contact on WhatsApp</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-stone-800 dark:bg-stone-900">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
              <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                Add Family or Farm Partner
              </h3>

              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="text-lg text-stone-400 hover:text-stone-600"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3">
              <div>
                <label className="mb-1 block font-bold text-stone-600 dark:text-stone-300">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Manpreet Singh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 font-bold dark:border-stone-700 dark:bg-stone-800"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-stone-600 dark:text-stone-300">
                  Relationship
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 font-semibold dark:border-stone-700 dark:bg-stone-800"
                >
                  <option value="Son">Son (बेटा)</option>
                  <option value="Daughter">Daughter (बेटी)</option>
                  <option value="Wife">Spouse / Wife (पत्नी)</option>
                  <option value="Husband">Husband (पति)</option>
                  <option value="Brother">Brother (भाई)</option>
                  <option value="Sister">Sister (बहन)</option>
                  <option value="Father">Father (पिता)</option>
                  <option value="Mother">Mother (माता)</option>
                  <option value="Partner">Farm Partner (साझेदार)</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold text-stone-600 dark:text-stone-300">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-stone-700 dark:bg-stone-800"
                />
              </div>

              <div className="space-y-3 rounded-xl bg-stone-50 p-3 dark:bg-stone-800">
                <p className="font-bold text-stone-700 dark:text-stone-200">
                  Farm Permissions
                </p>

                <label className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={canViewFarm}
                    onChange={(e) => setCanViewFarm(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span>Allow member to view farm data</span>
                </label>

                <label className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={canManageFarm}
                    onChange={(e) => setCanManageFarm(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span>Allow member to manage farm</span>
                </label>
              </div>

              {error && (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="rounded-xl px-4 py-2 font-bold text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
