import { useState, useCallback, useMemo } from 'react';
import { Loader2, MessageCircle, Mail, AlertCircle, Clock, Heart, Users } from 'lucide-react';
import { GuestResponseCard } from './GuestResponseCard';
import type { RsvpGuest, GuestUpdate, RsvpSubmission } from '../../types/rsvp.types';

interface RsvpFormStepProps {
  groupName: string;
  guests: RsvpGuest[];
  rsvpDeadline?: number;
  isDeadlinePassed: boolean;
  onSubmit: (submission: RsvpSubmission) => Promise<void>;
}

interface MessageSectionProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function MessageSection({ value, onChange, disabled }: MessageSectionProps) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-stone-600">
        <MessageCircle className="h-4 w-4 text-rose-400" />
        Message to the couple (optional)
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Share your well wishes or any special requests..."
        rows={3}
        className="w-full px-4 py-3 text-sm rounded-xl resize-none transition-all"
        style={{
          background: 'rgb(252 248 243)',
          border: '1px solid rgb(225 210 200)',
          boxShadow: 'inset 2px 2px 6px rgb(220 210 200 / 0.2), inset -2px -2px 6px rgb(255 255 255 / 0.5)'
        }}
      />
    </div>
  );
}

interface NewsletterSectionProps {
  email: string;
  onEmailChange: (email: string) => void;
  isSubscribed: boolean;
  onSubscriptionChange: (isSubscribed: boolean) => void;
  disabled?: boolean;
}

function NewsletterSection({
  email,
  onEmailChange,
  isSubscribed,
  onSubscriptionChange,
  disabled,
}: NewsletterSectionProps) {
  return (
    <div className="p-5 rounded-xl"
      style={{
        background: 'linear-gradient(135deg, rgb(252 240 235) 0%, rgb(248 232 225) 100%)',
        border: '1px solid rgb(235 215 205)'
      }}>
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isSubscribed}
          onChange={(e) => onSubscriptionChange(e.target.checked)}
          disabled={disabled}
          className="mt-0.5 w-4 h-4 text-rose-400 rounded border-stone-300 focus:ring-rose-300"
        />
        <div>
          <p className="font-medium text-stone-700">Keep me updated</p>
          <p className="text-sm text-stone-500">
            Send me updates about the wedding schedule and details
          </p>
        </div>
      </label>

      {isSubscribed && (
        <div className="flex items-center gap-3 pl-7 mt-3">
          <Mail className="h-4 w-4 text-stone-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            disabled={disabled}
            placeholder="your@email.com"
            className="flex-1 input-romantic"
          />
        </div>
      )}
    </div>
  );
}

interface SubmitButtonProps {
  confirmedCount: number;
  isSubmitting: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function SubmitButton({ confirmedCount, isSubmitting, disabled, onClick }: SubmitButtonProps) {
  const buttonText = useMemo(() => {
    if (isSubmitting) return 'Submitting...';
    if (confirmedCount > 0) return `Confirm ${confirmedCount} Attending`;
    return 'Submit Response';
  }, [confirmedCount, isSubmitting]);

  return (
    <button
      onClick={onClick}
      disabled={isSubmitting || disabled}
      className="w-full py-4 px-4 btn-romantic btn-primary-romantic disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isSubmitting && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
      {buttonText}
    </button>
  );
}

interface DeadlineWarningProps {
  deadline: number;
}

function DeadlineWarning({ deadline }: DeadlineWarningProps) {
  const daysRemaining = useMemo(() => {
    const now = Date.now();
    const diff = deadline - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  }, [deadline]);

  const isUrgent = daysRemaining <= 7;

  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl text-sm ${
      isUrgent 
        ? 'bg-rose-50 text-rose-700 border border-rose-200' 
        : 'bg-amber-50 text-amber-700 border border-amber-200'
    }`}>
      <Clock className="h-5 w-5 flex-shrink-0" />
      <span className="font-medium">
        {daysRemaining > 0 
          ? `RSVP deadline: ${daysRemaining} day${daysRemaining === 1 ? '' : 's'} remaining`
          : 'RSVP deadline has passed'
        }
      </span>
    </div>
  );
}

export function RsvpFormStep({
  groupName,
  guests,
  rsvpDeadline,
  isDeadlinePassed,
  onSubmit,
}: RsvpFormStepProps) {
  const [guestUpdates, setGuestUpdates] = useState<Record<string, GuestUpdate>>(() => {
    const initial: Record<string, GuestUpdate> = {};
    guests.forEach((guest) => {
      initial[guest._id] = {
        guestId: guest._id,
        status: guest.rsvpStatus,
        dietaryRestrictions: guest.dietaryRestrictions || '',
        songRequest: guest.songRequest || '',
        messageToCouple: guest.messageToCouple || '',
      };
    });
    return initial;
  });

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribeToNewsletter, setSubscribeToNewsletter] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const updateGuest = useCallback((guestId: string, updates: Partial<GuestUpdate>) => {
    setGuestUpdates((prev) => ({
      ...prev,
      [guestId]: { ...prev[guestId], ...updates },
    }));
  }, []);

  // Sync message to all guests
  const handleMessageChange = useCallback((value: string) => {
    setMessage(value);
    guests.forEach((guest) => {
      updateGuest(guest._id, { messageToCouple: value });
    });
  }, [guests, updateGuest]);

  const confirmedCount = useMemo(() => 
    Object.values(guestUpdates).filter((u) => u.status === 'confirmed').length,
    [guestUpdates]
  );

  const handleSubmit = async () => {
    if (isDeadlinePassed) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit({
        updates: Object.values(guestUpdates),
        newsletterEmail: subscribeToNewsletter ? newsletterEmail : undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center pb-4 border-b border-stone-100">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3"
          style={{
            background: 'linear-gradient(135deg, rgb(245 235 220) 0%, rgb(240 225 205) 100%)',
            border: '1px solid rgb(230 215 195)'
          }}>
          <Users className="h-5 w-5 text-amber-600" />
        </div>
        <h2 className="text-xl font-bold text-stone-700" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          {groupName}
        </h2>
        <p className="text-stone-500 text-sm mt-1">
          Please confirm attendance for each person
        </p>
      </div>

      {rsvpDeadline && <DeadlineWarning deadline={rsvpDeadline} />}

      {/* Guest List */}
      <div className="space-y-4">
        {guests.map((guest) => {
          const update = guestUpdates[guest._id];
          if (!update) return null;

          return (
            <GuestResponseCard
              key={guest._id}
              guest={guest}
              update={update}
              onUpdate={(updates) => updateGuest(guest._id, updates)}
            />
          );
        })}
      </div>

      {/* Message to Couple */}
      <MessageSection 
        value={message} 
        onChange={handleMessageChange}
        disabled={isDeadlinePassed}
      />

      {/* Newsletter */}
      <NewsletterSection
        email={newsletterEmail}
        onEmailChange={setNewsletterEmail}
        isSubscribed={subscribeToNewsletter}
        onSubscriptionChange={setSubscribeToNewsletter}
        disabled={isDeadlinePassed}
      />

      {/* Submit */}
      <SubmitButton
        confirmedCount={confirmedCount}
        isSubmitting={isSubmitting}
        disabled={isDeadlinePassed}
        onClick={handleSubmit}
      />
    </div>
  );
}
