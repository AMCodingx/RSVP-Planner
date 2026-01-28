import { Check, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '../../../../shared/lib/utils';

interface CodeEntryStepProps {
  rsvpCode: string;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
  isValid: boolean;
  isLoading: boolean;
}

const CODE_FORMAT_LENGTH = 9; // XXXX-XXXX
const CODE_INPUT_MAX_LENGTH = 9;

export function CodeEntryStep({
  rsvpCode,
  onCodeChange,
  onSubmit,
  isValid,
  isLoading,
}: CodeEntryStepProps) {
  const formatCode = (value: string): string => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const parts: string[] = [];
    
    for (let i = 0; i < cleaned.length; i += 4) {
      parts.push(cleaned.slice(i, i + 4));
    }
    
    return parts.join('-');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCode(e.target.value);
    
    if (formatted.length <= CODE_INPUT_MAX_LENGTH) {
      onCodeChange(formatted);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && isValid && !isLoading) {
      onSubmit();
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
            onKeyDown={handleKeyDown}
            placeholder="XXXX-XXXX"
            autoFocus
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
