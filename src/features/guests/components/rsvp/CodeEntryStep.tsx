import { Check, ArrowRight, Loader2, Sparkles } from 'lucide-react';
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
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
          style={{
            background: 'linear-gradient(135deg, rgb(245 235 220) 0%, rgb(240 225 205) 100%)',
            border: '1px solid rgb(230 215 195)'
          }}>
          <Sparkles className="h-6 w-6 text-amber-500" />
        </div>
        <h2 className="text-xl font-bold text-stone-700 mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          Enter Your RSVP Code
        </h2>
        <p className="text-stone-500 text-sm">
          Find the code on your invitation card
        </p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <input
            type="text"
            value={rsvpCode}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="XXXX-XXXX"
            autoFocus
            className={cn(
              'w-full px-4 py-5 text-center text-2xl font-mono font-bold tracking-[0.2em] rounded-xl transition-all uppercase',
              'bg-stone-50 border-2',
              isValid
                ? 'border-emerald-400 text-emerald-600'
                : 'border-stone-200 text-stone-700 focus:border-rose-300'
            )}
            style={{
              boxShadow: isValid 
                ? 'inset 0 2px 4px rgba(0,0,0,0.05), 0 0 0 4px rgba(16, 185, 129, 0.1)' 
                : 'inset 0 2px 4px rgba(0,0,0,0.05)'
            }}
          />
          {isLoading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400 animate-spin" />
          )}
          {isValid && !isLoading && (
            <Check className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
          )}
        </div>

        <button
          onClick={onSubmit}
          disabled={!isValid || isLoading}
          className={cn(
            'w-full py-4 px-4 font-medium rounded-xl transition-all flex items-center justify-center gap-2',
            isValid && !isLoading
              ? 'btn-romantic btn-primary-romantic'
              : 'bg-stone-100 text-stone-400 cursor-not-allowed'
          )}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>

      <div className="text-center text-sm text-stone-400 pt-4 border-t border-stone-100">
        <p>Having trouble?</p>
        <p className="mt-1">Contact the couple directly</p>
      </div>
    </div>
  );
}
