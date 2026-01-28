import { User, Utensils, Music, Heart, Baby } from 'lucide-react';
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
  
  const selectedStyles = {
    confirmed: 'from-emerald-400 to-emerald-500 text-white shadow-lg shadow-emerald-200',
    declined: 'from-stone-400 to-stone-500 text-white shadow-lg shadow-stone-200',
    pending: 'from-amber-400 to-amber-500 text-white shadow-lg shadow-amber-200',
  };

  const unselectedStyles = {
    confirmed: 'bg-white text-stone-600 border-stone-200 hover:border-emerald-300 hover:bg-emerald-50',
    declined: 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-stone-50',
    pending: 'bg-white text-stone-600 border-stone-200 hover:border-amber-300 hover:bg-amber-50',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex-1 py-2.5 px-4 text-sm font-medium rounded-xl border-2 transition-all',
        isSelected 
          ? `bg-gradient-to-br ${selectedStyles[status]}` 
          : unselectedStyles[status]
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
  const isChild = ageCategory === 'child';
  
  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
        isChild 
          ? 'bg-gradient-to-br from-amber-100 to-yellow-50' 
          : 'bg-gradient-to-br from-rose-100 to-pink-50'
      )}>
        {isChild ? (
          <Baby className="h-6 w-6 text-amber-500" />
        ) : (
          <User className="h-6 w-6 text-rose-500" />
        )}
      </div>
      <div>
        <p className="font-semibold text-stone-700">
          {firstName} {lastName}
        </p>
        <p className="text-xs text-stone-400 capitalize">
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
    <div className="space-y-3 pt-4 border-t border-stone-200/50">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-stone-100">
          <Utensils className="h-4 w-4 text-stone-400" />
        </div>
        <input
          type="text"
          value={update.dietaryRestrictions || ''}
          onChange={(e) => onUpdate({ dietaryRestrictions: e.target.value })}
          placeholder="Dietary restrictions (optional)"
          className="flex-1 input-romantic"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-stone-100">
          <Music className="h-4 w-4 text-stone-400" />
        </div>
        <input
          type="text"
          value={update.songRequest || ''}
          onChange={(e) => onUpdate({ songRequest: e.target.value })}
          placeholder="Song that gets you dancing (optional)"
          className="flex-1 input-romantic"
        />
      </div>
    </div>
  );
}

export function GuestResponseCard({ guest, update, onUpdate }: GuestResponseCardProps) {
  const isConfirmed = update.status === 'confirmed';
  const isAdult = guest.ageCategory === 'adult';

  return (
    <div className="p-5 rounded-2xl"
      style={{
        background: 'linear-gradient(145deg, rgb(255 253 250) 0%, rgb(252 248 243) 100%)',
        border: '1px solid rgb(230 220 210)',
        boxShadow: '0 4px 15px rgb(180 160 140 / 0.1)'
      }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
