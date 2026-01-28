import { Check, Heart, Calendar, MapPin, Sparkles } from 'lucide-react';

interface SuccessStepProps {
  partner1Name?: string;
  partner2Name?: string;
  weddingDate?: number;
  venueName?: string;
  ceremonyTime?: number;
}

export function SuccessStep({
  partner1Name,
  partner2Name,
  weddingDate,
  venueName,
  ceremonyTime,
}: SuccessStepProps) {
  const coupleNames = partner1Name && partner2Name 
    ? `${partner1Name} & ${partner2Name}` 
    : 'the happy couple';

  const formattedDate = weddingDate 
    ? new Date(weddingDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  const formattedTime = ceremonyTime
    ? new Date(ceremonyTime).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="text-center space-y-6">
      {/* Success Icon */}
      <div className="relative mx-auto w-24 h-24">
        <div className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(135deg, rgb(180 220 180) 0%, rgb(160 200 160) 100%)',
            boxShadow: '0 8px 30px rgb(160 200 160 / 0.4)'
          }} />
        <div className="absolute inset-2 rounded-full flex items-center justify-center bg-white">
          <Check className="h-10 w-10 text-emerald-500" strokeWidth={3} />
        </div>
        <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-amber-400 animate-pulse" />
        <Sparkles className="absolute -bottom-1 -left-1 h-4 w-4 text-amber-400 animate-pulse delay-300" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-stone-700 mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          Thank You!
        </h2>
        <p className="text-stone-500">
          Your RSVP has been submitted successfully
        </p>
      </div>

      {/* Wedding Details Card */}
      <div className="p-6 rounded-2xl text-left"
        style={{
          background: 'linear-gradient(135deg, rgb(252 245 240) 0%, rgb(248 240 235) 100%)',
          border: '1px solid rgb(235 225 215)'
        }}>
        <p className="text-sm text-stone-500 mb-4 text-center">
          We look forward to celebrating with you
        </p>

        <div className="space-y-4">
          {formattedDate && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white">
                <Calendar className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wider">Date</p>
                <p className="text-stone-700 font-medium">{formattedDate}</p>
              </div>
            </div>
          )}

          {formattedTime && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white">
                <Heart className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wider">Ceremony</p>
                <p className="text-stone-700 font-medium">{formattedTime}</p>
              </div>
            </div>
          )}

          {venueName && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white">
                <MapPin className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wider">Venue</p>
                <p className="text-stone-700 font-medium">{venueName}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="floral-divider text-stone-300 pt-2">
        <Heart className="h-4 w-4" />
      </div>

      <p className="text-sm text-stone-500">
        With love,<br />
        <span className="font-medium text-stone-700">{coupleNames}</span>
      </p>
    </div>
  );
}
