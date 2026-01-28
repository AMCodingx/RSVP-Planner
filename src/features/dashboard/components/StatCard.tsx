import { cn } from '../../../shared/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
  variant: 'success' | 'warning' | 'error';
}

const variantStyles = {
  success: {
    gradient: 'from-emerald-100 via-green-50 to-emerald-50',
    iconBg: 'from-emerald-400 to-green-500',
    iconColor: 'text-white',
    accent: 'bg-emerald-400',
    text: 'text-emerald-700',
    glow: 'shadow-emerald-200',
  },
  warning: {
    gradient: 'from-amber-100 via-yellow-50 to-amber-50',
    iconBg: 'from-amber-400 to-orange-400',
    iconColor: 'text-white',
    accent: 'bg-amber-400',
    text: 'text-amber-700',
    glow: 'shadow-amber-200',
  },
  error: {
    gradient: 'from-rose-100 via-pink-50 to-rose-50',
    iconBg: 'from-rose-400 to-pink-500',
    iconColor: 'text-white',
    accent: 'bg-rose-400',
    text: 'text-rose-700',
    glow: 'shadow-rose-200',
  },
};

export function StatCard({ title, value, subtitle, icon: Icon, variant }: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className="stat-card-romantic group">
      {/* Top gradient line */}
      <div className={cn("absolute top-0 left-0 right-0 h-1 bg-gradient-to-r", styles.iconBg)} />
      
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0",
            "bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-105",
            styles.iconBg,
            styles.glow
          )}
          style={{ boxShadow: `0 8px 25px rgb(var(--shadow-color) / 0.3)` }}>
            <Icon className={cn("h-7 w-7", styles.iconColor)} />
          </div>
          <div>
            <div className="text-xs font-medium text-stone-500 uppercase tracking-wider">
              {title}
            </div>
            <div className="text-3xl font-bold text-stone-700 mt-1">{value}</div>
          </div>
        </div>
      </div>
      
      <div className="mt-5 pt-4 border-t border-stone-200/60">
        <div className="text-sm text-stone-500 flex items-center gap-2">
          <span className={cn("w-1.5 h-1.5 rounded-full", styles.accent)} />
          {subtitle}
        </div>
      </div>
    </div>
  );
}
