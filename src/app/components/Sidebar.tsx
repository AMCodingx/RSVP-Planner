import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  Users,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  LogOut,
  User,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '../../shared/lib/utils';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  userEmail?: string;
  onSignOut: () => void;
}

interface NavItemConfig {
  name: string;
  href: string;
  icon: React.ElementType;
}

const navigation: NavItemConfig[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Guests', href: '/guests', icon: Users },
  { name: 'Couple', href: '/couples', icon: User },
  { name: 'Venue', href: '/venue', icon: MapPin },
];

function NavItem({
  item,
  isCollapsed,
  isActive,
  onClick,
}: {
  item: NavItemConfig;
  isCollapsed: boolean;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      to={item.href}
      onClick={onClick}
      className={cn(
        'group flex items-center text-sm font-medium rounded-xl transition-all duration-200',
        isCollapsed ? 'justify-center p-3' : 'justify-start px-4 py-3',
        isActive
          ? 'bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800/60 dark:hover:text-white'
      )}
      title={isCollapsed ? item.name : undefined}
    >
      <Icon className={cn('flex-shrink-0 h-5 w-5', !isCollapsed && 'mr-3')} />
      {!isCollapsed && <span className="truncate">{item.name}</span>}
    </Link>
  );
}

function UserDropdown({
  userEmail,
  onSignOut,
  isCollapsed,
}: {
  userEmail?: string;
  onSignOut: () => void;
  isCollapsed: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownContent = (
    <div className="mt-2 p-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700 mb-2">
        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {userEmail || 'User'}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">Wedding Planner</p>
      </div>
      <button
        onClick={onSignOut}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );

  if (isCollapsed) {
    return (
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex justify-center"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
            <User className="h-5 w-5 text-white" />
          </div>
        </button>
        {isOpen && (
          <div className="absolute left-full ml-2 bottom-0 w-56 z-50">{dropdownContent}</div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
          <User className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {userEmail || 'User'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Wedding Planner</p>
        </div>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-gray-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-400" />
        )}
      </button>
      {isOpen && dropdownContent}
    </div>
  );
}

export function Sidebar({ isCollapsed, onToggleCollapse, userEmail, onSignOut }: SidebarProps) {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleMobileClose = () => setIsMobileOpen(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          type="button"
          className="bg-white dark:bg-gray-900 p-3 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 transition-colors"
          onClick={() => setIsMobileOpen(true)}
        >
          <Menu className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Mobile sidebar */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleMobileClose}
          />
          <div className="relative flex flex-col w-72 bg-white dark:bg-gray-900 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <Logo />
              <button
                onClick={handleMobileClose}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1">
              {navigation.map((item) => (
                <NavItem
                  key={item.name}
                  item={item}
                  isCollapsed={false}
                  isActive={location.pathname === item.href}
                  onClick={handleMobileClose}
                />
              ))}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <UserDropdown userEmail={userEmail} onSignOut={onSignOut} isCollapsed={false} />
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar with floating collapse button */}
      <div
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300',
          isCollapsed ? 'lg:w-16' : 'lg:w-64'
        )}
      >
        {/* Logo section */}
        <div className="h-16 flex items-center px-4 border-b border-gray-200 dark:border-gray-700">
          {isCollapsed ? (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
              <Heart className="h-4 w-4 text-white" />
            </div>
          ) : (
            <Logo />
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navigation.map((item) => (
            <NavItem
              key={item.name}
              item={item}
              isCollapsed={isCollapsed}
              isActive={location.pathname === item.href}
              onClick={() => {}}
            />
          ))}
        </nav>

        {/* User Menu */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <UserDropdown userEmail={userEmail} onSignOut={onSignOut} isCollapsed={isCollapsed} />
        </div>

        {/* Floating collapse toggle button */}
        <button
          onClick={onToggleCollapse}
          className={cn(
            'absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 flex items-center justify-center',
            'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-md',
            'hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-rose-500'
          )}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="h-3 w-3 text-gray-500" />
          ) : (
            <ChevronLeft className="h-3 w-3 text-gray-500" />
          )}
        </button>
      </div>
    </>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
        <Heart className="h-4 w-4 text-white" />
      </div>
      <div>
        <h1 className="text-sm font-bold text-gray-900 dark:text-white">Wedding RSVP</h1>
        <p className="text-[10px] text-gray-500 dark:text-gray-400">Planner</p>
      </div>
    </div>
  );
}
