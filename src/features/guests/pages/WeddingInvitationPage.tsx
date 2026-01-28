import { useState, useEffect, useCallback } from 'react';
import { Heart, Calendar, MapPin, Clock, Check, Music, Utensils, MessageCircle, Mail, Loader2, Sparkles } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { cn } from '../../../shared/lib/utils';
import type { Id } from '../../../../convex/_generated/dataModel';

type RsvpStatus = 'pending' | 'confirmed' | 'declined';
type ViewState = 'invitation' | 'verifying' | 'rsvp-form' | 'success';

interface GuestUpdate {
  guestId: Id<'guests'>;
  status: RsvpStatus;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

interface GroupData {
  token: string;
  groupName: string;
  guests: Array<{
    _id: Id<'guests'>;
    firstName: string;
    lastName: string;
    rsvpStatus: RsvpStatus;
    ageCategory: 'adult' | 'child';
  }>;
}

const RSVP_CODE_KEY = 'wedding-rsvp-code';
const RSVP_TOKEN_KEY = 'wedding-rsvp-token';

export function WeddingInvitationPage() {
  const [viewState, setViewState] = useState<ViewState>('invitation');
  const [rsvpCode, setRsvpCode] = useState('');
  const [groupData, setGroupData] = useState<GroupData | null>(null);
  const [error, setError] = useState('');
  // State for managing the RSVP section visibility

  // Check localStorage on mount for saved code
  useEffect(() => {
    const savedCode = localStorage.getItem(RSVP_CODE_KEY);
    const savedToken = localStorage.getItem(RSVP_TOKEN_KEY);
    
    if (savedCode) {
      setRsvpCode(savedCode);
    }
    
    // If we have a token, auto-fetch the group
    if (savedToken) {
      // This will be handled by the query below
    }
  }, []);

  // Query to verify code
  const verifyCode = useQuery(
    api.groups.verifyRsvpCode,
    viewState === 'verifying' && rsvpCode.length >= 8 ? { code: rsvpCode } : 'skip'
  );

  // Query to get group by token (for returning visitors)
  const savedToken = localStorage.getItem(RSVP_TOKEN_KEY);
  const groupByToken = useQuery(
    api.groups.getGroupWithGuestsPublic,
    savedToken && viewState === 'invitation' ? { token: savedToken } : 'skip'
  );

  // Mutation to submit RSVP
  const submitRsvp = useMutation(api.guests.submitRsvpPublic);

  // Handle code verification
  useEffect(() => {
    if (viewState === 'verifying' && verifyCode) {
      if (verifyCode.token) {
        // Save to localStorage
        localStorage.setItem(RSVP_CODE_KEY, rsvpCode);
        localStorage.setItem(RSVP_TOKEN_KEY, verifyCode.token);
        
        // Fetch group data
        setGroupData({
          token: verifyCode.token,
          groupName: verifyCode.groupName,
          guests: [], // Will be fetched when opening RSVP form
        });
        setViewState('rsvp-form');
      } else {
        setError('Invalid RSVP code. Please check your invitation card.');
        setViewState('invitation');
      }
    }
  }, [verifyCode, viewState, rsvpCode]);

  // Handle auto-load for returning visitors
  useEffect(() => {
    if (groupByToken && viewState === 'invitation' && savedToken) {
      setGroupData({
        token: savedToken,
        groupName: groupByToken.group.name,
        guests: groupByToken.guests,
      });
    }
  }, [groupByToken, viewState, savedToken]);

  const handleCodeSubmit = useCallback(() => {
    setError('');
    
    if (rsvpCode.length < 8) {
      setError('Please enter a valid 8-character code');
      return;
    }
    
    setViewState('verifying');
  }, [rsvpCode]);

  const handleRsvpSubmit = useCallback(async (
    updates: GuestUpdate[],
    newsletterEmail?: string
  ) => {
    if (!groupData) return;
    
    await submitRsvp({
      token: groupData.token,
      updates,
      newsletterEmail,
    });
    
    setViewState('success');
  }, [groupData, submitRsvp]);

  const clearSavedCode = useCallback(() => {
    localStorage.removeItem(RSVP_CODE_KEY);
    localStorage.removeItem(RSVP_TOKEN_KEY);
    setRsvpCode('');
    setGroupData(null);
    setViewState('invitation');
  }, []);

  const formatCode = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const parts = [];
    for (let i = 0; i < cleaned.length; i += 4) {
      parts.push(cleaned.slice(i, i + 4));
    }
    return parts.join('-');
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCode(e.target.value);
    if (formatted.length <= 9) {
      setRsvpCode(formatted);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-rose-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <HeroSection />

      {/* Wedding Details */}
      <DetailsSection />

      {/* RSVP Section */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* RSVP Header */}
            <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-6 text-center">
              <h2 className="text-2xl font-bold text-white mb-2">RSVP</h2>
              <p className="text-rose-100">Let us know if you can make it</p>
            </div>

            {/* RSVP Content */}
            <div className="p-6 md:p-8">
              {viewState === 'invitation' && (
                <InvitationRsvpState
                  rsvpCode={rsvpCode}
                  onCodeChange={handleCodeChange}
                  onSubmit={handleCodeSubmit}
                  error={error}
                  hasSavedCode={!!savedToken}
                  savedGroupName={groupData?.groupName}
                  onClearSavedCode={clearSavedCode}
                  onContinueWithSaved={() => setViewState('rsvp-form')}
                />
              )}

              {viewState === 'verifying' && (
                <VerifyingState />
              )}

              {viewState === 'rsvp-form' && groupData && (
                <RsvpForm
                  groupName={groupData.groupName}
                  initialGuests={groupData.guests.length > 0 ? groupData.guests : undefined}
                  token={groupData.token}
                  onSubmit={handleRsvpSubmit}
                  onCancel={() => setViewState('invitation')}
                />
              )}

              {viewState === 'success' && (
                <SuccessState onRsvpAgain={() => setViewState('invitation')} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <FooterSection />
    </div>
  );
}

// Hero Section Component
function HeroSection() {
  return (
    <section className="relative py-20 px-4 text-center overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 opacity-20">
        <Sparkles className="h-8 w-8 text-rose-400" />
      </div>
      <div className="absolute top-20 right-16 opacity-20">
        <Sparkles className="h-6 w-6 text-rose-400" />
      </div>
      <div className="absolute bottom-10 left-1/4 opacity-20">
        <Sparkles className="h-10 w-10 text-rose-400" />
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-rose-100 dark:bg-rose-900/30 rounded-full mb-4">
            <Heart className="h-10 w-10 text-rose-500 fill-rose-500" />
          </div>
        </div>

        <p className="text-rose-500 font-medium tracking-widest uppercase mb-4">
          Together with our families
        </p>

        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
          We're Getting Married!
        </h1>

        <p className="text-xl text-gray-600 dark:text-gray-400">
          We would be honored by your presence
        </p>
      </div>
    </section>
  );
}

// Wedding Details Section
function DetailsSection() {
  const details = [
    {
      icon: Calendar,
      label: 'Date',
      value: 'June 15, 2025',
      subvalue: 'Saturday',
    },
    {
      icon: Clock,
      label: 'Time',
      value: '4:00 PM',
      subvalue: 'Ceremony starts promptly',
    },
    {
      icon: MapPin,
      label: 'Venue',
      value: 'Grand Wedding Hall',
      subvalue: '123 Love Street, Amsterdam',
    },
  ];

  return (
    <section className="py-12 px-4 bg-white/50 dark:bg-gray-800/50">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 bg-rose-100 dark:bg-rose-900/30 rounded-full mb-4">
                <detail.icon className="h-6 w-6 text-rose-500" />
              </div>
              <p className="text-sm text-rose-500 font-medium mb-1">{detail.label}</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">{detail.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{detail.subvalue}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// RSVP States
function InvitationRsvpState({
  rsvpCode,
  onCodeChange,
  onSubmit,
  error,
  hasSavedCode,
  savedGroupName,
  onClearSavedCode,
  onContinueWithSaved,
}: {
  rsvpCode: string;
  onCodeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  error: string;
  hasSavedCode: boolean;
  savedGroupName?: string;
  onClearSavedCode: () => void;
  onContinueWithSaved: () => void;
}) {
  const [showNewCode, setShowNewCode] = useState(!hasSavedCode);

  if (hasSavedCode && !showNewCode) {
    return (
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
          <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <p className="text-gray-900 dark:text-white font-medium">
            Welcome back{savedGroupName ? `, ${savedGroupName}` : ''}!
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            We have your RSVP code saved
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={onContinueWithSaved}
            className="w-full py-3 px-4 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors"
          >
            Continue with saved code
          </button>
          <button
            onClick={() => setShowNewCode(true)}
            className="w-full py-2 px-4 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            Use a different code
          </button>
          <button
            onClick={onClearSavedCode}
            className="text-xs text-gray-400 hover:text-red-500"
          >
            Clear saved code
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Enter the RSVP code from your invitation card
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <div className="relative">
        <input
          type="text"
          value={rsvpCode}
          onChange={onCodeChange}
          placeholder="XXXX-XXXX"
          className={cn(
            'w-full px-4 py-4 text-center text-2xl font-mono font-bold tracking-wider border-2 rounded-xl bg-gray-50 dark:bg-gray-700 focus:outline-none transition-all uppercase',
            error
              ? 'border-red-300 focus:border-red-500'
              : 'border-gray-200 dark:border-gray-600 focus:border-rose-500 text-gray-900 dark:text-white'
          )}
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={rsvpCode.length < 8}
        className={cn(
          'w-full py-3 px-4 font-medium rounded-lg transition-all',
          rsvpCode.length >= 8
            ? 'bg-rose-500 hover:bg-rose-600 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
        )}
      >
        Find My Invitation
      </button>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        Having trouble? Contact the couple directly
      </p>
    </div>
  );
}

function VerifyingState() {
  return (
    <div className="text-center py-8">
      <Loader2 className="h-8 w-8 text-rose-500 animate-spin mx-auto mb-4" />
      <p className="text-gray-600 dark:text-gray-400">Finding your invitation...</p>
    </div>
  );
}

// RSVP Form Component
function RsvpForm({
  groupName,
  initialGuests,
  token,
  onSubmit,
  onCancel,
}: {
  groupName: string;
  initialGuests?: Array<{
    _id: Id<'guests'>;
    firstName: string;
    lastName: string;
    rsvpStatus: RsvpStatus;
    ageCategory: 'adult' | 'child';
  }>;
  token: string;
  onSubmit: (updates: GuestUpdate[], newsletterEmail?: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [guests, setGuests] = useState(initialGuests || []);
  const [isLoadingGuests, setIsLoadingGuests] = useState(!initialGuests);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribeToNewsletter, setSubscribeToNewsletter] = useState(false);

  // Fetch guests if not provided
  useEffect(() => {
    if (!initialGuests) {
      // Fetch guests using token
      fetch(`/api/groups/by-token/${token}`)
        .then(res => res.json())
        .then(data => {
          if (data?.guests) {
            setGuests(data.guests);
          }
          setIsLoadingGuests(false);
        })
        .catch(() => setIsLoadingGuests(false));
    }
  }, [initialGuests, token]);

  const [updates, setUpdates] = useState<Record<string, GuestUpdate>>(() => {
    const initial: Record<string, GuestUpdate> = {};
    guests.forEach((g) => {
      initial[g._id] = {
        guestId: g._id,
        status: g.rsvpStatus,
        dietaryRestrictions: '',
        songRequest: '',
        messageToCouple: '',
      };
    });
    return initial;
  });

  // Update when guests load
  useEffect(() => {
    const newUpdates: Record<string, GuestUpdate> = {};
    guests.forEach((g) => {
      newUpdates[g._id] = {
        guestId: g._id,
        status: g.rsvpStatus,
        dietaryRestrictions: updates[g._id]?.dietaryRestrictions || '',
        songRequest: updates[g._id]?.songRequest || '',
        messageToCouple: updates[g._id]?.messageToCouple || '',
      };
    });
    setUpdates(newUpdates);
  }, [guests]);

  const updateGuest = (guestId: string, field: keyof GuestUpdate, value: string) => {
    setUpdates((prev) => ({
      ...prev,
      [guestId]: { ...prev[guestId], [field]: value },
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(
        Object.values(updates),
        subscribeToNewsletter ? newsletterEmail : undefined
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmedCount = Object.values(updates).filter((u) => u?.status === 'confirmed').length;

  if (isLoadingGuests) {
    return (
      <div className="text-center py-8">
        <Loader2 className="h-8 w-8 text-rose-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Loading your group...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center border-b border-gray-100 dark:border-gray-700 pb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">Responding for</p>
        <p className="text-xl font-semibold text-gray-900 dark:text-white">{groupName}</p>
      </div>

      {/* Guest List */}
      <div className="space-y-3">
        {guests.map((guest) => {
          const update = updates[guest._id];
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
                  onChange={(status) => updateGuest(guest._id, 'status', status)}
                />
              </div>

              {update.status === 'confirmed' && guest.ageCategory === 'adult' && (
                <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      value={update.dietaryRestrictions}
                      onChange={(e) => updateGuest(guest._id, 'dietaryRestrictions', e.target.value)}
                      placeholder="Dietary restrictions (optional)"
                      className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Music className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      value={update.songRequest}
                      onChange={(e) => updateGuest(guest._id, 'songRequest', e.target.value)}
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
          value={updates[guests[0]?._id]?.messageToCouple || ''}
          onChange={(e) => guests[0] && updateGuest(guests[0]._id, 'messageToCouple', e.target.value)}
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

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 py-3 px-4 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmedCount > 0
            ? `Confirm ${confirmedCount} Attending`
            : 'Submit Response'}
        </button>
      </div>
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

function SuccessState({ onRsvpAgain }: { onRsvpAgain: () => void }) {
  return (
    <div className="text-center space-y-6 py-4">
      <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
        <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Thank You!
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Your response has been recorded. We can't wait to celebrate with you!
        </p>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Your RSVP code is saved. You can come back anytime to update your response.
        </p>
      </div>

      <button
        onClick={onRsvpAgain}
        className="text-rose-500 hover:text-rose-600 font-medium"
      >
        RSVP for someone else
      </button>
    </div>
  );
}

// Footer Section
function FooterSection() {
  return (
    <footer className="py-8 px-4 text-center text-gray-500 dark:text-gray-400 text-sm">
      <p>Made with ❤️ for our special day</p>
    </footer>
  );
}
