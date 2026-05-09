import React, { useState } from 'react';
import { useStore } from '../store';
import { Lock, UtensilsCrossed } from 'lucide-react';

export default function Login() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const login = useStore(state => state.login);
  const settings = useStore(state => state.settings);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(pin);
    if (!success) {
      setError(true);
      setPin('');
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-brand-background)] p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-[var(--color-brand-accent)]">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-[var(--color-brand-primary)] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-500/30">
            <UtensilsCrossed size={32} />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center text-[var(--color-brand-text)] mb-2">
          {settings.businessName}
        </h1>
        <p className="text-center text-gray-500 mb-8">Enter your PIN to access the POS</p>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(false);
                }}
                className={`block w-full pl-11 pr-4 py-4 border ${error ? 'border-red-500 bg-red-50' : 'border-gray-200'} rounded-2xl text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)] bg-gray-50 transition-colors`}
                placeholder="••••"
                maxLength={4}
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-sm mt-2 text-center">Invalid PIN. Please try again.</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map((key) => (
              <button
                key={key}
                type={key === 'OK' ? 'submit' : 'button'}
                onClick={() => {
                  if (key === 'C') {
                    setPin('');
                    setError(false);
                  } else if (key !== 'OK') {
                    if (pin.length < 4) {
                       setPin(prev => prev + key);
                       setError(false);
                    }
                  }
                }}
                className={`py-4 rounded-xl text-xl font-medium transition-all active:scale-95 ${
                  key === 'OK' 
                    ? 'bg-[var(--color-brand-primary)] text-white shadow-md hover:bg-green-800' 
                    : key === 'C'
                      ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      : 'bg-white border border-gray-200 text-[var(--color-brand-text)] hover:border-[var(--color-brand-secondary)] hover:text-[var(--color-brand-primary)]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </form>

        <div className="mt-8 text-center text-sm text-gray-400">
           &copy; {currentYear} Peterise & Estherrose POS
        </div>
      </div>
    </div>
  );
}
