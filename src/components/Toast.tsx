import React from 'react';
import { useStore } from '../store';
import { Check, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Toast() {
  const toast = useStore(state => state.toast);
  
  if (!toast) return null;

  const icons = {
    success: <Check size={18} className="text-green-600" />,
    error: <AlertCircle size={18} className="text-red-600" />,
    info: <Info size={18} className="text-blue-600" />
  };

  const bgColors = {
    success: "bg-white border-green-100 text-green-900 shadow-green-900/5",
    error: "bg-white border-red-100 text-red-900 shadow-red-900/5",
    info: "bg-white border-blue-100 text-blue-900 shadow-blue-900/5"
  };

  const iconBgs = {
    success: "bg-green-50",
    error: "bg-red-50",
    info: "bg-blue-50"
  };

  return (
    <div className="fixed bottom-6 right-6 z-[300] animate-in slide-in-from-right-full duration-300">
      <div className={cn(
        "flex items-center gap-4 px-6 py-4 rounded-2xl border shadow-2xl min-w-[320px]",
        bgColors[toast.type]
      )}>
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", iconBgs[toast.type])}>
          {icons[toast.type]}
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold tracking-tight uppercase leading-none mb-1">{toast.type}</p>
          <p className="text-sm opacity-90 font-medium">{toast.message}</p>
        </div>
      </div>
    </div>
  );
}
