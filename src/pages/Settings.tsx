import { useStore } from '../store';
import { Save } from 'lucide-react';
import React, { useState } from 'react';

export default function Settings() {
  const settings = useStore(state => state.settings);
  const updateSettings = useStore(state => state.updateSettings);
  const currentStaff = useStore(state => state.currentStaff);
  
  const [formData, setFormData] = useState(settings);
  const [savedStatus, setSavedStatus] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  if (currentStaff?.role !== 'Admin') {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center bg-[var(--color-brand-background)]">
         <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-sm text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-500">Only administrators can access and modify store settings.</p>
         </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)] overflow-y-auto">
      <div className="flex justify-between items-center mb-6 shrink-0 max-w-3xl border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Configure your POS system preferences</p>
        </div>
        {savedStatus && <span className="text-[var(--color-brand-primary)] font-medium bg-[var(--color-brand-accent)] px-3 py-1 rounded-lg">Saved successfully!</span>}
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
           <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">Business Details</h2>
           
           <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                 <input 
                   type="text" 
                   value={formData.businessName}
                   onChange={e => setFormData({...formData, businessName: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                 />
              </div>
              
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                 <input 
                   type="text" 
                   value={formData.phone}
                   onChange={e => setFormData({...formData, phone: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                 />
              </div>
              
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Currency Symbol</label>
                 <input 
                   type="text" 
                   value={formData.currency}
                   onChange={e => setFormData({...formData, currency: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                 />
              </div>

              <div className="col-span-2">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Business Address</label>
                 <textarea 
                   value={formData.address}
                   onChange={e => setFormData({...formData, address: e.target.value})}
                   rows={2}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none resize-none"
                 />
              </div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
           <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">Receipt Configuration</h2>
           
           <div className="space-y-4">
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Footer Message 1</label>
                 <input 
                   type="text" 
                   value={formData.receiptFooterMessage1}
                   onChange={e => setFormData({...formData, receiptFooterMessage1: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                 />
              </div>
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Footer Message 2</label>
                 <input 
                   type="text" 
                   value={formData.receiptFooterMessage2}
                   onChange={e => setFormData({...formData, receiptFooterMessage2: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                 />
              </div>
           </div>
        </div>

        <div className="flex justify-end pt-4">
           <button 
             type="submit"
             className="flex items-center gap-2 bg-[var(--color-brand-primary)] text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20"
           >
              <Save size={20} /> Save Settings
           </button>
        </div>
      </form>
    </div>
  );
}
