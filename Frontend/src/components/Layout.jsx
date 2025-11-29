import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { User } from 'lucide-react';

const Layout = () => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="flex h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-slate-900">
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 glass z-10 flex items-center justify-between px-6 sticky top-0">
          <div className="text-slate-300">
            <span className="font-medium tracking-wide">{currentDate}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-2 ring-white/10">
              <User size={20} />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

