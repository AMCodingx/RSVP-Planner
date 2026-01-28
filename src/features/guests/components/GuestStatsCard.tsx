import { cn } from '../../../shared/lib/utils';

interface GuestStatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'amber' | 'red';
}

const colorStyles = {
  blue: 'bg-gradient-to-br from-blue-400 to-blue-500',
  green: 'bg-gradient-to-br from-emerald-400 to-emerald-500',
  amber: 'bg-gradient-to-br from-amber-400 to-amber-500',
  red: 'bg-gradient-to-br from-rose-400 to-rose-500',
};

export function GuestStatsCard({ title, value, icon: Icon, color }: GuestStatsCardProps) {
  return (
    <div className="soft-card p-4 transition-all duration-300 hover:scale-[1.02]">
      <div className="flex items-center gap-3">
        <div className={cn('p-2.5 rounded-xl shadow-md', colorStyles[color])}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-xs font-medium text-stone-500 uppercase tracking-wider">{title}</div>
          <div className="text-2xl font-bold text-stone-700">{value}</div>
        </div>
      </div>
    </div>
  );
}
