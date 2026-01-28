import { User, Utensils, Music } from 'lucide-react';
import { cn } from '../../../../shared/lib/utils';
import type { RsvpGuest, GuestUpdate } from '../../types/rsvp.types';
import type { RsvpStatus, AgeCategory } from '../../types';

interface GuestResponseCardProps {
  guest: RsvpGuest;
  update: GuestUpdate;
  onUpdate: (updates: Partial<GuestUpdate>) => void;
}

interface StatusButtonProps {
  status: RsvpStatus;
  currentStatus: RsvpStatus;
  label: string;
  onClick: () => void;
}

function StatusButton({ status, currentStatus, label, onClick }: StatusButtonProps) {
  const isSelected = currentStatus === status;
  
  const statusStyles = {
    confirmed: 'bg-green-500 text-white border-green-500 hover:bg-green-600',
    declined: 'bg-gray-500 text-white border-gray-500 hover:bg-gray-600',
    pending: 'bg-amber-400 text-white border-amber-400 hover:bg-amber-500',
  };

  const unselectedStyles = {
    confirmed: 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-green-300 hover:bg-green-50 dark:hover:bg-green-900/20',
    declined: 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600/50',
    pending: 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex-1 py-2 px-3 text-sm font-medium rounded-lg border-2 transition-all',
        isSelected ? statusStyles[status] : unselectedStyles[status]
      )}
    >
      {label}
    </button>
  );
}

interface GuestInfoProps {
  firstName: string;
  lastName: string;
  ageCategory: AgeCategory;
}

function GuestInfo({ firstName, lastName, ageCategory }: GuestInfoProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center flex-shrink-0">
        <User className="h-5 w-5 text-rose-500" />
      </div>
      <div>
        <p className="font-semibold text-gray-900 dark:text-white">
          {firstName} {lastName}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
          {ageCategory}
        </p>
      </div>
    </div>
  );
}

interface ConfirmedGuestDetailsProps {
  update: GuestUpdate;
  onUpdate: (updates: Partial<GuestUpdate>) => void;
}

function ConfirmedGuestDetails({ update, onUpdate }: ConfirmedGuestDetailsProps) {
  return (
    <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-600">
      <div className="flex items-center gap-2">
        <Utensils className="h-4 w-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={update.dietaryRestrictions || ''}
          onChange={(e) => onUpdate({ dietaryRestrictions: e.target.value })}
          placeholder="Dietary restrictions (optional)"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>

      <div className="flex items-center gap-2">
        <Music className="h-4 w-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={update.songRequest || ''}
          onChange={(e) => onUpdate({ songRequest: e.target.value })}
          placeholder="Song that gets you dancing (optional)"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>
    </div>
  );
}

export function GuestResponseCard({ guest, update, onUpdate }: GuestResponseCardProps) {
  const isConfirmed = update.status === 'confirmed';
  const isAdult = guest.ageCategory === 'adult';

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <GuestInfo 
          firstName={guest.firstName} 
          lastName={guest.lastName} 
          ageCategory={guest.ageCategory} 
        />
        
        <div className="flex gap-2">
          <StatusButton
            status="confirmed"
            currentStatus={update.status}
            label="Accept"
            onClick={() => onUpdate({ status: 'confirmed' })}
          />
          <StatusButton
            status="declined"
            currentStatus={update.status}
            label="Decline"
            onClick={() => onUpdate({ status: 'declined' })}
          />
        </div>
      </div>

      {isConfirmed && isAdult && (
        <ConfirmedGuestDetails update={update} onUpdate={onUpdate} />
      )}
    </div>
  );
}
