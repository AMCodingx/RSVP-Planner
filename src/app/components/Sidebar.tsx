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
  Sparkles,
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
  { name: 'Couple', href: '/couples', icon: Heart },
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
        'group flex items-center text-sm font-medium rounded-xl transition-all duration-300',
        isCollapsed ? 'justify-center p-3' : 'justify-start px-4 py-3',
        isActive
          ? 'nav-item-romantic active'
          : 'nav-item-romantic hover:bg-rose-50/50'
      )}
      title={isCollapsed ? item.name : undefined}
    >
      <Icon className={cn(
        'flex-shrink-0 h-5 w-5 transition-colors duration-300',
        isActive ? 'text-rose-500' : 'text-stone-500 group-hover:text-rose-400',
        !isCollapsed && 'mr-3'
      )} />
      {!isCollapsed && (
        <span className={cn(
          'truncate transition-colors duration-300',
          isActive ? 'text-rose-600 font-semibold' : 'text-stone-600'
        )}>
          {item.name}
        </span>
      )}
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
    <div className="mt-2 p-2 rounded-xl border border-stone-200/60 shadow-xl"
      style={{
        background: 'linear-gradient(145deg, rgb(255 253 250) 0%, rgb(252 248 243) 100%)',
        boxShadow: '0 10px 40px rgb(180 160 140 / 0.2), 0 4px 12px rgb(180 160 140 / 0.1)'
      }}>
      <div className="px-3 py-2 border-b border-stone-200/50 mb-2">
        <p className="text-sm font-medium text-stone-700 truncate">
          {userEmail || 'User'}
        </p>
        <p className="text-xs text-stone-400 flex items-center gap-1 mt-0.5">
          <Sparkles className="h-3 w-3" />
          Wedding Planner
        </p>
      </div>
      <button
        onClick={onSignOut}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-600 hover:text-rose-500 rounded-lg transition-colors"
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
          <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
              boxShadow: '0 4px 15px rgb(200 130 130 / 0.35)'
            }}>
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
        className="w-full flex items-center gap-3 p-2.5 rounded-xl transition-all duration-300 hover:bg-stone-100/50"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
            boxShadow: '0 4px 15px rgb(200 130 130 / 0.35)'
          }}>
          <User className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-medium text-stone-700 truncate">
            {userEmail || 'User'}
          </p>
          <p className="text-xs text-stone-400">Wedding Planner</p>
        </div>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-stone-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-stone-400" />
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
          onClick={() => setIsMobileOpen(true)}
          className="p-3 rounded-xl transition-all duration-300"
          style={{
            background: 'linear-gradient(145deg, rgb(255 253 250) 0%, rgb(252 248 243) 100%)',
            border: '1px solid rgb(230 220 210)',
            boxShadow: '0 4px 20px rgb(180 160 140 / 0.2), 0 2px 8px rgb(180 160 140 / 0.1)'
          }}
        >
          <Menu className="h-5 w-5 text-stone-600" />
        </button>
      </div>

      {/* Mobile sidebar */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm"
            onClick={handleMobileClose}
          />
          <div className="relative flex flex-col w-72 h-full sidebar-romantic shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-stone-200/50">
              <Logo />
              <button
                onClick={handleMobileClose}
                className="p-2 rounded-lg hover:bg-stone-100/50 transition-colors"
              >
                <X className="h-5 w-5 text-stone-500" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-6 space-y-1">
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

            <div className="p-3 border-t border-stone-200/50">
              <UserDropdown userEmail={userEmail} onSignOut={onSignOut} isCollapsed={false} />
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 sidebar-romantic transition-all duration-300',
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        )}
        style={{
          boxShadow: '4px 0 20px rgb(180 160 140 / 0.1)'
        }}
      >
        {/* Logo section */}
        <div className="h-20 flex items-center px-5 border-b border-stone-200/50">
          {isCollapsed ? (
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto"
              style={{
                background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
                boxShadow: '0 4px 15px rgb(200 130 130 / 0.35)'
              }}>
              <Heart className="h-5 w-5 text-white" />
            </div>
          ) : (
            <Logo />
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-8 px-3 space-y-1">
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

        {/* Decorative floral element */}
        {!isCollapsed && (
          <div className="px-6 pb-4">
            <div className="floral-divider text-stone-300">
              <Heart className="h-3 w-3" />
            </div>
          </div>
        )}

        {/* User Menu */}
        <div className="p-3 border-t border-stone-200/50">
          <UserDropdown userEmail={userEmail} onSignOut={onSignOut} isCollapsed={isCollapsed} />
        </div>

        {/* Floating collapse toggle button */}
        <button
          onClick={onToggleCollapse}
          className={cn(
            'absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-14 flex items-center justify-center',
            'bg-white border border-stone-200 rounded-full transition-all duration-200',
            'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-rose-300'
          )}
          style={{
            boxShadow: '2px 2px 10px rgb(180 160 140 / 0.2), -2px -2px 10px rgb(255 255 255 / 0.8)'
          }}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="h-3 w-3 text-stone-400" />
          ) : (
            <ChevronLeft className="h-3 w-3 text-stone-400" />
          )}
        </button>
      </div>
    </>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{
          background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
          boxShadow: '0 4px 15px rgb(200 130 130 / 0.35)'
        }}>
        <Heart className="h-5 w-5 text-white" />
      </div>
      <div>
        <h1 className="text-base font-bold text-stone-700" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          Wedding RSVP
        </h1>
        <p className="text-[10px] text-stone-400 tracking-wider uppercase">Planner</p>
      </div>
    </div>
  );
}
