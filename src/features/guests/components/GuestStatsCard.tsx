import { cn } from '../../../shared/lib/utils';

interface GuestStatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'amber' | 'red';
}

const colorStyles = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

export function GuestStatsCard({ title, value, icon: Icon, color }: GuestStatsCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <div className={cn('p-2 rounded-lg', colorStyles[color])}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
        </div>
      </div>
    </div>
  );
}
