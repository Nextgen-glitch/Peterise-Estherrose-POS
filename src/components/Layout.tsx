import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ClipboardList, 
  Receipt, 
  Package, 
  MenuSquare, 
  Users, 
  Settings,
  LogOut,
  UtensilsCrossed
} from 'lucide-react';
import { useStore } from '../store';
import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';

const MENU_ITEMS = [
  { path: '/pos', icon: ShoppingCart, label: 'POS / New Order' },
  { path: '/orders', icon: ClipboardList, label: 'Orders' },
  { path: '/receipts', icon: Receipt, label: 'Receipts' },
  { path: '/inventory', icon: Package, label: 'Inventory' },
  { path: '/dashboard', icon: LayoutDashboard, label: 'Sales Dashboard' },
  { path: '/menu', icon: MenuSquare, label: 'Menu Management', adminOnly: true },
  { path: '/staff', icon: Users, label: 'Staff', adminOnly: true },
  { path: '/settings', icon: Settings, label: 'Settings', adminOnly: true },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const logout = useStore(state => state.logout);
  const currentStaff = useStore(state => state.currentStaff);
  const [time, setTime] = useState(new Date());

  const filteredMenuItems = MENU_ITEMS.filter(item => !item.adminOnly || currentStaff?.role === 'Admin');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen flex bg-[var(--color-brand-background)] w-full overflow-hidden print:h-auto print:overflow-visible">
      {/* Sidebar */}
      <aside className="w-64 bg-[var(--color-brand-primary)] text-white flex flex-col shrink-0 print:hidden z-20">
        <div className="p-6 border-b border-[var(--color-brand-secondary)]/30 line-clamp-2">
          <h1 className="text-white font-bold text-lg leading-tight uppercase tracking-wider italic">Peterise & <br/>Estherrose</h1>
          <p className="text-[var(--color-brand-accent)] text-[10px] mt-1 font-medium opacity-80 uppercase">Kitchen & Catering</p>
        </div>
        
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto text-sm font-medium">
          {filteredMenuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-white/15 text-white' 
                    : 'text-[var(--color-brand-accent)] hover:bg-white/5'
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--color-brand-secondary)]/30 flex flex-col">
           <button
            onClick={logout}
            className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-[var(--color-brand-accent)] hover:bg-white/5 transition-colors text-left text-sm font-medium"
          >
            <LogOut size={20} />
            <span>End Shift</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible flex-shrink min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10 print:hidden">
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-500">
              {format(time, 'EEEE, MMMM d, yyyy')} • {format(time, 'h:mm a')}
            </div>
          </div>

          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 rounded-full bg-[var(--color-brand-secondary)] text-white flex items-center justify-center font-bold text-xs uppercase">
               {currentStaff?.name.charAt(0)}
             </div>
             <div className="text-xs">
               <p className="font-semibold text-gray-800">{currentStaff?.name}</p>
               <p className="text-gray-500">{currentStaff?.role}</p>
             </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-hidden relative print:overflow-visible">
          {children}
        </main>
      </div>
    </div>
  );
}
