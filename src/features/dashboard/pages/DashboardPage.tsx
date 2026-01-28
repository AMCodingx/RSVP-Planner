import { Heart, Check, Clock, X, UserCheck, Baby, MapPin } from 'lucide-react';
import { useDashboardStats } from '../hooks/useDashboard';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { cn } from '../../../shared/lib/utils';

export function DashboardPage() {
  const { stats, isLoading, hasGuests } = useDashboardStats();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="max-w-full">
      <div className="p-6">
        <Header />

        {!hasGuests ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {/* RSVP Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <StatCard
                title="Attending"
                value={stats?.confirmedGuests ?? 0}
                subtitle={`${stats?.responseRate ?? 0}% response rate`}
                icon={Check}
                variant="success"
              />
              <StatCard
                title="Needs Response"
                value={stats?.pendingGuests ?? 0}
                subtitle={`out of ${stats?.totalGuests ?? 0} invited`}
                icon={Clock}
                variant="warning"
              />
              <StatCard
                title="Declined"
                value={stats?.declinedGuests ?? 0}
                subtitle="not attending"
                icon={X}
                variant="error"
              />
            </div>

            {/* Demographics & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <DemographicsCard
                adults={stats?.adultGuests ?? 0}
                children={stats?.childGuests ?? 0}
              />
              <SummaryCard
                title="Groups"
                value={stats?.totalGroups ?? 0}
                subtitle="Invitation groups"
                icon={MapPin}
                variant="emerald"
              />
              <SummaryCard
                title="Couples"
                value={stats?.totalCouples ?? 0}
                subtitle="Wedding couples"
                icon={Heart}
                variant="rose"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="mb-6">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
          <Heart className="h-5 w-5 text-rose-500" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Wedding Dashboard</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Track your wedding planning progress and guest responses
          </p>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6">
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Loading Dashboard
          </h3>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Please wait while we gather your wedding data...
          </p>
        </div>
      </div>
    </div>
  );
}

function DemographicsCard({ adults, children }: { adults: number; children: number }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center space-x-2 mb-4">
        <div className="p-2 bg-purple-500 rounded-lg">
          <UserCheck className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Age Groups</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Guest demographics</p>
        </div>
      </div>

      <div className="space-y-3">
        <DemographicRow icon={UserCheck} label="Adults" count={adults} color="gray" />
        <DemographicRow icon={Baby} label="Children" count={children} color="blue" />
      </div>
    </div>
  );
}

function DemographicRow({
  icon: Icon,
  label,
  count,
  color,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  color: 'gray' | 'blue';
}) {
  const bgColor = color === 'gray' ? 'bg-gray-50 dark:bg-gray-700/40' : 'bg-blue-50 dark:bg-blue-900/30';
  const iconBg = color === 'gray' ? 'bg-gray-600' : 'bg-blue-500';

  return (
    <div className={cn('rounded-lg p-4', bgColor)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={cn('p-2 rounded-md', iconBg)}>
            <Icon className="h-3.5 w-3.5 text-white" />
          </div>
          <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">{label}</div>
        </div>
        <div className="text-xl font-bold text-gray-900 dark:text-white">{count}</div>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
  variant: 'emerald' | 'rose';
}) {
  const colors =
    variant === 'emerald'
      ? { bg: 'bg-emerald-500', light: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400' }
      : { bg: 'bg-rose-500', light: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-600 dark:text-rose-400' };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center space-x-2 mb-4">
        <div className={cn('p-2 rounded-lg', colors.bg)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
      </div>

      <div className={cn('rounded-lg p-4 text-center', colors.light)}>
        <div className={cn('text-3xl font-bold', colors.text)}>{value}</div>
        <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mt-1">Total {title}</div>
      </div>
    </div>
  );
}
