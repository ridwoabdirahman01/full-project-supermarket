import { useAuth } from '../../context/AuthContext';
import Badge from '../ui/Badge';
import { LogOut, User, Menu, Store } from 'lucide-react';

const Navbar = ({ onToggleMobileSidebar }) => {
  const { user, role, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left Side: Mobile Menu Button & Brand */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 lg:hidden focus:outline-none"
            aria-label="Toggle navigation"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center space-x-2.5 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-xs">
              <Store className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Supermarket</span>
          </div>
        </div>

        {/* Right Side: User Details & Logout */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
            <div className="w-9 h-9 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700">
              <User className="w-5 h-5" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-slate-800 leading-tight">
                {user?.email || user?.username || 'User'}
              </p>
              <div className="mt-0.5">
                <Badge variant={role === 'ADMIN' ? 'primary' : 'success'}>
                  {role === 'ADMIN' ? 'Administrator' : 'Cashier'}
                </Badge>
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            type="button"
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200 hover:border-red-200"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
