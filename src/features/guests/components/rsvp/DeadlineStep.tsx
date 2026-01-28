import { CalendarX2, Mail } from 'lucide-react';

interface DeadlineStepProps {
  coupleNames?: string;
  contactEmail?: string;
}

export function DeadlineStep({ coupleNames, contactEmail }: DeadlineStepProps) {
  return (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto">
        <CalendarX2 className="h-10 w-10 text-amber-600 dark:text-amber-400" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          RSVP Deadline Has Passed
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          We're sorry, but the RSVP deadline for this event has passed.
        </p>
      </div>

      <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          If you need to make changes to your response or have any questions, 
          please contact {coupleNames || 'the couple'} directly.
        </p>
      </div>

      {contactEmail && (
        <a
          href={`mailto:${contactEmail}`}
          className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600 font-medium"
        >
          <Mail className="h-4 w-4" />
          {contactEmail}
        </a>
      )}
    </div>
  );
}
