import { useStore, Staff } from '../store';
import { Shield, Mail, KeySquare, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';

export default function StaffPage() {
  const staff = useStore(state => state.staff);
  const currentStaff = useStore(state => state.currentStaff);
  const addStaff = useStore(state => state.addStaff);
  const deleteStaff = useStore(state => state.deleteStaff);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', role: 'Cashier' as const, pin: '' });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name || newStaff.pin.length !== 4) return;

    const member: Staff = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStaff.name,
      role: newStaff.role,
      pin: newStaff.pin
    };

    addStaff(member);
    setShowAddModal(false);
    setNewStaff({ name: '', role: 'Cashier', pin: '' });
  };

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)]">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-[var(--color-brand-primary)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add New Staff
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map(member => (
          <div key={member.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
            {currentStaff?.id === member.id && (
              <div className="absolute top-0 right-0 bg-[var(--color-brand-accent)] text-[var(--color-brand-primary)] text-xs font-bold px-3 py-1 rounded-bl-xl border-b border-l border-green-200">
                 Current User
              </div>
            )}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl font-bold text-gray-400 group-hover:bg-[var(--color-brand-accent)] group-hover:text-[var(--color-brand-primary)] transition-colors">
                   {member.name.charAt(0)}
                </div>
                <div>
                   <h2 className="text-xl font-bold text-gray-900">{member.name}</h2>
                   <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                     {member.role === 'Admin' ? <Shield size={14} className="text-purple-500"/> : null}
                     {member.role}
                   </p>
                </div>
              </div>
              {member.id !== currentStaff?.id && (
                <button 
                  onClick={() => {
                    if (confirm(`Are you sure you want to remove ${member.name}?`)) {
                      deleteStaff(member.id);
                    }
                  }}
                  className="text-gray-300 hover:text-red-500 transition-colors p-2"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
            
            <div className="border-t border-gray-100 mt-4 pt-4">
               <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-1"><KeySquare size={14} /> PIN</span>
                  <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 tracking-widest">{member.pin}</span>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Add New Staff Member</h2>
            <form onSubmit={handleAddStaff} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)]"
                  value={newStaff.name}
                  onChange={e => setNewStaff({ ...newStaff, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)]"
                  value={newStaff.role}
                  onChange={e => setNewStaff({ ...newStaff, role: e.target.value as 'Admin' | 'Cashier' })}
                >
                  <option value="Cashier">Cashier</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Login PIN (4 digits)</label>
                <input 
                  type="text" 
                  maxLength={4}
                  required
                  pattern="\d{4}"
                  placeholder="e.g. 1234"
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] font-mono tracking-widest"
                  value={newStaff.pin}
                  onChange={e => setNewStaff({ ...newStaff, pin: e.target.value.replace(/\D/g, '') })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[var(--color-brand-primary)] text-white rounded-lg font-medium hover:bg-green-700"
                >
                  Create Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
