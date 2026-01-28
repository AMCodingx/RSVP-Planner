import { Check, Calendar, MapPin, Clock } from 'lucide-react';
import { useMemo } from 'react';

interface SuccessStepProps {
  partner1Name?: string;
  partner2Name?: string;
  weddingDate?: number;
  venueName?: string;
  ceremonyTime?: number;
}

function formatDate(timestamp: number | undefined): string {
  if (!timestamp) return 'June 15, 2025';
  return new Date(timestamp).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatTime(timestamp: number | undefined): string {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function SuccessStep({
  partner1Name,
  partner2Name,
  weddingDate,
  venueName,
  ceremonyTime,
}: SuccessStepProps) {
  const coupleNames = useMemo(() => {
    if (partner1Name && partner2Name) {
      return `${partner1Name} & ${partner2Name}`;
    }
    return 'the couple';
  }, [partner1Name, partner2Name]);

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

      {/* Wedding Details Card */}
      <div className="space-y-3">
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Wedding Date
          </p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 mt-1">
            <Calendar className="h-5 w-5 text-rose-500" />
            {formatDate(weddingDate)}
          </p>
        </div>

        {ceremonyTime && (
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Ceremony Time
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 mt-1">
              <Clock className="h-5 w-5 text-rose-500" />
              {formatTime(ceremonyTime)}
            </p>
          </div>
        )}

        {venueName && (
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Venue
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 mt-1">
              <MapPin className="h-5 w-5 text-rose-500" />
              {venueName}
            </p>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        If you need to make changes, please contact {coupleNames} directly.
      </p>
    </div>
  );
}
