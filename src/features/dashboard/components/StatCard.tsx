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
    bg: 'bg-green-500',
    border: 'border-green-100 dark:border-green-900/30',
    light: 'bg-green-100 dark:bg-green-900/20',
  },
  warning: {
    bg: 'bg-amber-500',
    border: 'border-amber-100 dark:border-amber-900/30',
    light: 'bg-amber-100 dark:bg-amber-900/20',
  },
  error: {
    bg: 'bg-red-500',
    border: 'border-red-100 dark:border-red-900/30',
    light: 'bg-red-100 dark:bg-red-900/20',
  },
};

export function StatCard({ title, value, subtitle, icon: Icon, variant }: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={cn('p-2.5 rounded-lg', styles.bg)}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {title}
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</div>
          </div>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        <div className="text-xs text-gray-600 dark:text-gray-300">{subtitle}</div>
      </div>
    </div>
  );
}
