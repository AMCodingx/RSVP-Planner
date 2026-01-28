import { CalendarX, Clock, Heart } from 'lucide-react';

interface DeadlineStepProps {
  coupleNames?: string;
}

export function DeadlineStep({ coupleNames }: DeadlineStepProps) {
  const displayNames = coupleNames || 'the couple';

  return (
    <div className="text-center py-8">
      <div className="relative mx-auto w-20 h-20 mb-6">
        <div className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(135deg, rgb(240 220 220) 0%, rgb(230 200 200) 100%)',
          }} />
        <div className="absolute inset-2 rounded-full flex items-center justify-center bg-white">
          <CalendarX className="h-8 w-8 text-rose-400" />
        </div>
        <Clock className="absolute -bottom-1 -right-1 h-5 w-5 text-stone-400" />
      </div>

      <h2 className="text-2xl font-bold text-stone-700 mb-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        RSVP Deadline Has Passed
      </h2>
      
      <p className="text-stone-500 mb-6 leading-relaxed">
        We're sorry, but the RSVP deadline for this invitation has passed.
        If you need to make changes to your response, please contact {displayNames} directly.
      </p>

      <div className="p-5 rounded-xl inline-block"
        style={{
          background: 'linear-gradient(135deg, rgb(252 245 245) 0%, rgb(248 240 240) 100%)',
          border: '1px solid rgb(235 215 215)'
        }}>
        <p className="text-sm text-stone-500 flex items-center gap-2">
          <Heart className="h-4 w-4 text-rose-400" />
          We hope to celebrate with you!
        </p>
      </div>
    </div>
  );
}
