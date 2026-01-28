import { useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Heart, Calendar, MapPin, Check, Music, Utensils, Mail, ArrowRight, Loader2, MessageCircle } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { cn } from '../../../shared/lib/utils';
import type { Id } from '../../../../convex/_generated/dataModel';

type RsvpStatus = 'pending' | 'confirmed' | 'declined';

interface GuestUpdate {
  guestId: Id<'guests'>;
  status: RsvpStatus;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

export function GuestRSVPPage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const tokenFromQuery = searchParams.get('token');
  const effectiveToken = token || tokenFromQuery;

  const [step, setStep] = useState<'code' | 'loading' | 'form' | 'success'>('code');
  const [rsvpCode, setRsvpCode] = useState('');
  const [groupData, setGroupData] = useState<{
    token: string;
    groupName: string;
    guests: Array<{
      _id: Id<'guests'>;
      firstName: string;
      lastName: string;
      rsvpStatus: RsvpStatus;
      ageCategory: 'adult' | 'child';
    }>;
  } | null>(null);

  const verifyCode = useQuery(
    api.groups.verifyRsvpCode,
    step === 'code' && rsvpCode.length >= 8 ? { code: rsvpCode } : 'skip'
  );

  const groupWithGuests = useQuery(
    api.groups.getGroupWithGuestsPublic,
    effectiveToken ? { token: effectiveToken } : 'skip'
  );

  const submitRsvp = useMutation(api.guests.submitRsvpPublic);

  const handleCodeSubmit = useCallback(async () => {
    if (!verifyCode) return;
    
    setStep('loading');
    
    setTimeout(() => {
      setGroupData({
        token: verifyCode.token,
        groupName: verifyCode.groupName,
        guests: [],
      });
      setStep('form');
    }, 500);
  }, [verifyCode]);

  const handleTokenAccess = useCallback(() => {
    if (groupWithGuests) {
      setGroupData({
        token: effectiveToken!,
        groupName: groupWithGuests.group.name,
        guests: groupWithGuests.guests,
      });
      setStep('form');
    }
  }, [groupWithGuests, effectiveToken]);

  useState(() => {
    if (effectiveToken) {
      handleTokenAccess();
    }
  });

  if (effectiveToken && step === 'code') {
    handleTokenAccess();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-rose-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">You're Invited!</h1>
            <p className="text-rose-100 text-sm">We would be honored by your presence</p>
          </div>

          {/* Content */}
          <div className="p-8">
            {step === 'code' && (
              <CodeEntryStep
                rsvpCode={rsvpCode}
                onCodeChange={setRsvpCode}
                onSubmit={handleCodeSubmit}
                isValid={!!verifyCode}
                isLoading={!!(rsvpCode.length >= 8 && verifyCode === undefined)}
              />
            )}

            {step === 'loading' && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 text-rose-500 animate-spin mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Finding your invitation...</p>
              </div>
            )}

            {step === 'form' && groupData && (
              <RSVPFormStep
                groupName={groupData.groupName}
                guests={groupData.guests}
                onSubmit={async (updates, newsletterEmail) => {
                  await submitRsvp({
                    token: groupData.token,
                    updates,
                    newsletterEmail,
                  });
                  setStep('success');
                }}
              />
            )}

            {step === 'success' && (
              <SuccessStep />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CodeEntryStep({
  rsvpCode,
  onCodeChange,
  onSubmit,
  isValid,
  isLoading,
}: {
  rsvpCode: string;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
  isValid: boolean;
  isLoading: boolean;
}) {
  const formatCode = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const parts = [];
    for (let i = 0; i < cleaned.length; i += 4) {
      parts.push(cleaned.slice(i, i + 4));
    }
    return parts.join('-');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCode(e.target.value);
    if (formatted.length <= 9) {
      onCodeChange(formatted);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Enter Your RSVP Code
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Find the code on your invitation card
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={rsvpCode}
            onChange={handleChange}
            placeholder="XXXX-XXXX"
            className={cn(
              'w-full px-4 py-4 text-center text-2xl font-mono font-bold tracking-wider border-2 rounded-xl bg-gray-50 dark:bg-gray-700 focus:outline-none transition-all uppercase',
              isValid
                ? 'border-green-500 text-green-600 dark:text-green-400'
                : 'border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:border-rose-500'
            )}
          />
          {isLoading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 animate-spin" />
          )}
          {isValid && !isLoading && (
            <Check className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
          )}
        </div>

        <button
          onClick={onSubmit}
          disabled={!isValid || isLoading}
          className={cn(
            'w-full py-3 px-4 font-medium rounded-lg transition-all flex items-center justify-center gap-2',
            isValid && !isLoading
              ? 'bg-rose-500 hover:bg-rose-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
          )}
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Having trouble?</p>
        <p className="mt-1">Contact the couple directly</p>
      </div>
    </div>
  );
}

function RSVPFormStep({
  groupName,
  guests,
  onSubmit,
}: {
  groupName: string;
  guests: Array<{
    _id: Id<'guests'>;
    firstName: string;
    lastName: string;
    rsvpStatus: RsvpStatus;
    ageCategory: 'adult' | 'child';
  }>;
  onSubmit: (updates: GuestUpdate[], newsletterEmail?: string) => Promise<void>;
}) {
  const [guestUpdates, setGuestUpdates] = useState<Record<string, GuestUpdate>>(() => {
    const initial: Record<string, GuestUpdate> = {};
    guests.forEach((guest) => {
      initial[guest._id] = {
        guestId: guest._id,
        status: guest.rsvpStatus,
        dietaryRestrictions: '',
        songRequest: '',
        messageToCouple: '',
      };
    });
    return initial;
  });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribeToNewsletter, setSubscribeToNewsletter] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateGuest = (guestId: string, updates: Partial<GuestUpdate>) => {
    setGuestUpdates((prev) => ({
      ...prev,
      [guestId]: { ...prev[guestId], ...updates },
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(
        Object.values(guestUpdates),
        subscribeToNewsletter ? newsletterEmail : undefined
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmedCount = Object.values(guestUpdates).filter((u) => u.status === 'confirmed').length;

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

      {/* Guest List */}
      <div className="space-y-3">
        {guests.map((guest) => {
          const update = guestUpdates[guest._id];
          if (!update) return null;

          return (
            <div
              key={guest._id}
              className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {guest.firstName} {guest.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {guest.ageCategory}
                  </p>
                </div>
                <StatusSelect
                  value={update.status}
                  onChange={(status) => updateGuest(guest._id, { status })}
                />
              </div>

              {update.status === 'confirmed' && guest.ageCategory === 'adult' && (
                <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={update.dietaryRestrictions}
                      onChange={(e) => updateGuest(guest._id, { dietaryRestrictions: e.target.value })}
                      placeholder="Dietary restrictions (optional)"
                      className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Music className="h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={update.songRequest}
                      onChange={(e) => updateGuest(guest._id, { songRequest: e.target.value })}
                      placeholder="Song that gets you dancing (optional)"
                      className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Message to Couple */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          <MessageCircle className="h-4 w-4" />
          Message to the couple (optional)
        </label>
        <textarea
          value={guestUpdates[guests[0]?._id]?.messageToCouple || ''}
          onChange={(e) => {
            if (guests[0]) {
              updateGuest(guests[0]._id, { messageToCouple: e.target.value });
            }
          }}
          placeholder="Share your well wishes..."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
        />
      </div>

      {/* Newsletter */}
      <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={subscribeToNewsletter}
            onChange={(e) => setSubscribeToNewsletter(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-rose-500 focus:ring-rose-500 rounded"
          />
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Keep me updated</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Send me updates about the wedding schedule and details
            </p>
          </div>
        </label>

        {subscribeToNewsletter && (
          <div className="flex items-center gap-2 pl-7">
            <Mail className="h-4 w-4 text-gray-400" />
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full py-3 px-4 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {confirmedCount > 0
          ? `Confirm ${confirmedCount} Attending`
          : 'Submit Response'}
      </button>
    </div>
  );
}

function StatusSelect({
  value,
  onChange,
}: {
  value: RsvpStatus;
  onChange: (value: RsvpStatus) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as RsvpStatus)}
      className={cn(
        'px-3 py-2 text-sm font-medium rounded-lg border-2 focus:outline-none focus:ring-2 focus:ring-rose-500',
        value === 'confirmed'
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
          : value === 'declined'
          ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-400'
          : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
      )}
    >
      <option value="pending">Pending</option>
      <option value="confirmed">Joyfully Accept</option>
      <option value="declined">Regretfully Decline</option>
    </select>
  );
}

function SuccessStep() {
  return (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
        <Check className="h-10 w-10 text-green-600 dark:text-green-400" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Thank You!
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Your response has been recorded. We can't wait to celebrate with you!
        </p>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Wedding Date
        </p>
        <p className="text-lg font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 mt-1">
          <Calendar className="h-5 w-5 text-rose-500" />
          June 15, 2025
        </p>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Venue
        </p>
        <p className="text-lg font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 mt-1">
          <MapPin className="h-5 w-5 text-rose-500" />
          Grand Wedding Hall
        </p>
      </div>
    </div>
  );
}
