import { useState, useCallback, useMemo } from 'react';
import { Loader2, MessageCircle, Mail, AlertCircle } from 'lucide-react';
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
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
        <MessageCircle className="h-4 w-4" />
        Message to the couple (optional)
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Share your well wishes..."
        rows={3}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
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
    <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl space-y-3">
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isSubscribed}
          onChange={(e) => onSubscriptionChange(e.target.checked)}
          disabled={disabled}
          className="mt-0.5 w-4 h-4 text-rose-500 focus:ring-rose-500 rounded disabled:opacity-50"
        />
        <div>
          <p className="font-medium text-gray-900 dark:text-white">Keep me updated</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Send me updates about the wedding schedule and details
          </p>
        </div>
      </label>

      {isSubscribed && (
        <div className="flex items-center gap-2 pl-7">
          <Mail className="h-4 w-4 text-gray-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            disabled={disabled}
            placeholder="your@email.com"
            className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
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
      className="w-full py-3 px-4 bg-rose-500 hover:bg-rose-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
    >
      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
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
    <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
      isUrgent 
        ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' 
        : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
    }`}>
      <AlertCircle className="h-4 w-4 flex-shrink-0" />
      <span>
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

  // Sync message to all guests (we'll use the first guest's message as the group message)
  const handleMessageChange = useCallback((value: string) => {
    setMessage(value);
    // Update message for all guests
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
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
          {groupName}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Please confirm attendance for each person
        </p>
      </div>

      {rsvpDeadline && <DeadlineWarning deadline={rsvpDeadline} />}

      {/* Guest List */}
      <div className="space-y-3">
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
