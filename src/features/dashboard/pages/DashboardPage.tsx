import { Heart, Check, Clock, X, UserCheck, Baby, MapPin, Calendar, Sparkles, Users } from 'lucide-react';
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
    <div className="page-container">
      <Header />

      {!hasGuests ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <WelcomeBanner stats={stats} />

          {/* RSVP Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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

          {/* Secondary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <MiniStatCard
              title="Total Guests"
              value={stats?.totalGuests ?? 0}
              icon={Users}
              gradient="from-rose-100 to-pink-50"
              iconColor="text-rose-500"
            />
            <MiniStatCard
              title="Adults"
              value={stats?.adultGuests ?? 0}
              icon={UserCheck}
              gradient="from-emerald-100 to-green-50"
              iconColor="text-emerald-500"
            />
            <MiniStatCard
              title="Children"
              value={stats?.childGuests ?? 0}
              icon={Baby}
              gradient="from-amber-100 to-yellow-50"
              iconColor="text-amber-500"
            />
            <MiniStatCard
              title="Groups"
              value={stats?.totalGroups ?? 0}
              icon={MapPin}
              gradient="from-violet-100 to-purple-50"
              iconColor="text-violet-500"
            />
          </div>

          {/* Bottom Section - Groups & Couples */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SummaryCard
              title="Invitation Groups"
              value={stats?.totalGroups ?? 0}
              subtitle="groups created"
              icon={MapPin}
              color="emerald"
              description="Each group represents a family or household receiving one invitation"
            />
            <SummaryCard
              title="Wedding Couples"
              value={stats?.totalCouples ?? 0}
              subtitle="couple profiles"
              icon={Heart}
              color="rose"
              description="Number of couples planning their wedding"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
            boxShadow: '0 8px 25px rgb(200 130 130 / 0.35)'
          }}>
          <Heart className="h-7 w-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold gradient-text-romantic">Wedding Dashboard</h1>
          <p className="text-sm text-stone-500 mt-1 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Track your wedding planning progress and guest responses
          </p>
        </div>
      </div>
    </div>
  );
}

function WelcomeBanner({ stats }: { stats: any }) {
  const responseRate = stats?.responseRate ?? 0;
  let message = "Your wedding journey begins here";
  let submessage = "Start by adding your first guests to see your dashboard come to life";

  if (stats?.totalGuests > 0) {
    if (responseRate === 0) {
      message = "Invitations are ready to be sent";
      submessage = "Share the RSVP codes with your guests to start receiving responses";
    } else if (responseRate < 50) {
      message = "Responses are starting to come in";
      submessage = "Keep track of who's attending as the replies arrive";
    } else if (responseRate < 100) {
      message = "Almost everyone has responded";
      submessage = "Just a few more replies to complete your guest list";
    } else {
      message = "All responses received!";
      submessage = "Your guest list is complete. Time to finalize the details";
    }
  }

  return (
    <div className="romantic-card p-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-40 h-40 opacity-10"
        style={{
          background: 'radial-gradient(circle, rgb(200 150 130) 0%, transparent 70%)',
          transform: 'translate(30%, -30%)'
        }} />
      <div className="absolute bottom-0 left-0 w-32 h-32 opacity-10"
        style={{
          background: 'radial-gradient(circle, rgb(200 130 130) 0%, transparent 70%)',
          transform: 'translate(-30%, 30%)'
        }} />
      
      <div className="relative z-10 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgb(245 235 220) 0%, rgb(240 225 205) 100%)',
            border: '1px solid rgb(230 215 195)'
          }}>
          <Calendar className="h-8 w-8 text-amber-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-stone-700">{message}</h2>
          <p className="text-sm text-stone-500 mt-1">{submessage}</p>
        </div>
        {stats?.totalGuests > 0 && (
          <div className="ml-auto text-right hidden sm:block">
            <div className="text-3xl font-bold gradient-text-romantic">{responseRate}%</div>
            <div className="text-xs text-stone-400 uppercase tracking-wider">Response Rate</div>
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="page-container">
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
            <div className="absolute inset-0 rounded-full border-t-2 border-rose-400 animate-spin" />
            <Heart className="absolute inset-0 m-auto h-6 w-6 text-rose-400" />
          </div>
          <h3 className="text-xl font-semibold text-stone-700 mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Loading Dashboard
          </h3>
          <p className="text-sm text-stone-500">
            Please wait while we gather your wedding data...
          </p>
        </div>
      </div>
    </div>
  );
}

function MiniStatCard({ 
  title, 
  value, 
  icon: Icon, 
  gradient, 
  iconColor 
}: { 
  title: string; 
  value: number; 
  icon: React.ElementType; 
  gradient: string;
  iconColor: string;
}) {
  return (
    <div className="soft-card p-4 flex items-center gap-4 transition-all duration-300 hover:scale-[1.02]">
      <div className={cn(
        "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
        "bg-gradient-to-br",
        gradient
      )}>
        <Icon className={cn("h-6 w-6", iconColor)} />
      </div>
      <div>
        <p className="text-xs text-stone-500 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-stone-700">{value}</p>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
  color: 'emerald' | 'rose';
  description: string;
}) {
  const colors = color === 'emerald' 
    ? {
        bg: 'from-emerald-100 to-green-50',
        icon: 'text-emerald-600',
        accent: 'bg-emerald-200',
        text: 'text-emerald-700'
      }
    : {
        bg: 'from-rose-100 to-pink-50',
        icon: 'text-rose-600',
        accent: 'bg-rose-200',
        text: 'text-rose-700'
      };

  return (
    <div className="romantic-card p-6">
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0",
          "bg-gradient-to-br",
          colors.bg
        )}>
          <Icon className={cn("h-7 w-7", colors.icon)} />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-medium text-stone-600">{title}</h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-stone-700">{value}</span>
            <span className="text-sm text-stone-400">{subtitle}</span>
          </div>
          <p className="text-xs text-stone-400 mt-3 leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}
