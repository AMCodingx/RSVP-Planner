import { UserCheck, UserX, Clock } from 'lucide-react';
import { cn } from '../../../shared/lib/utils';
import type { RsvpStatus } from '../types';

interface GuestStatusBadgeProps {
  status: RsvpStatus;
}

const statusConfig: Record<
  RsvpStatus,
  {
    icon: React.ElementType;
    label: string;
    className: string;
  }
> = {
  confirmed: {
    icon: UserCheck,
    label: 'Confirmed',
    className: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  },
  declined: {
    icon: UserX,
    label: 'Declined',
    className: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
  },
  pending: {
    icon: Clock,
    label: 'Pending',
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  },
};

export function GuestStatusBadge({ status }: GuestStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1',
        config.className
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}
