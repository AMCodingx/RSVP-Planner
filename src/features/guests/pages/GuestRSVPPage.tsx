import { useParams } from 'react-router-dom';
import { Heart, Calendar, MapPin, Check, X } from 'lucide-react';
import { useState } from 'react';

export function GuestRSVPPage() {
  const { token } = useParams<{ token: string }>();
  const [rsvpStatus, setRsvpStatus] = useState<'confirmed' | 'declined' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRSVP = async (status: 'confirmed' | 'declined') => {
    setIsSubmitting(true);
    // TODO: Implement RSVP submission
    console.log('RSVP:', status, 'for token:', token);
    setRsvpStatus(status);
    setIsSubmitting(false);
  };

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
            {rsvpStatus ? (
              <div className="text-center">
                <div
                  className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                    rsvpStatus === 'confirmed'
                      ? 'bg-green-100 dark:bg-green-900/20'
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}
                >
                  {rsvpStatus === 'confirmed' ? (
                    <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
                  ) : (
                    <X className="h-8 w-8 text-gray-600 dark:text-gray-400" />
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {rsvpStatus === 'confirmed' ? 'Wonderful!' : "We're sorry to miss you"}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {rsvpStatus === 'confirmed'
                    ? "Thank you for confirming. We can't wait to celebrate with you!"
                    : "Thank you for letting us know. You'll be missed!"}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <Calendar className="h-5 w-5 text-rose-500" />
                    <span>June 15, 2025 at 4:00 PM</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <MapPin className="h-5 w-5 text-rose-500" />
                    <span>Grand Wedding Hall, New York</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => handleRSVP('confirmed')}
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Check className="h-5 w-5" />
                    Joyfully Accept
                  </button>
                  <button
                    onClick={() => handleRSVP('declined')}
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <X className="h-5 w-5" />
                    Regretfully Decline
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
