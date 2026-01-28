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
    className: 'bg-emerald-100 text-emerald-700',
  },
  declined: {
    icon: UserX,
    label: 'Declined',
    className: 'bg-rose-100 text-rose-700',
  },
  pending: {
    icon: Clock,
    label: 'Pending',
    className: 'bg-amber-100 text-amber-700',
  },
};

export function GuestStatusBadge({ status }: GuestStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5',
        config.className
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}
