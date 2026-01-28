import { Heart, Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  subMessage?: string;
}

export function LoadingScreen({ 
  message = 'Loading...', 
  subMessage 
}: LoadingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, rgb(252 248 243) 0%, rgb(255 250 245) 50%, rgb(250 245 238) 100%)'
      }}>
      <div className="text-center">
        {/* Animated heart */}
        <div className="relative mb-6">
          <div className="absolute inset-0 animate-ping">
            <Heart className="h-16 w-16 text-rose-300 mx-auto opacity-30" fill="currentColor" />
          </div>
          <Heart 
            className="h-16 w-16 text-rose-400 mx-auto animate-pulse relative" 
            fill="currentColor" 
          />
          <Sparkles className="h-6 w-6 text-amber-400 absolute -top-2 -right-2 animate-bounce" />
        </div>
        
        {/* Loading text */}
        <h2 className="text-xl font-bold text-stone-700 mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          {message}
        </h2>
        
        {subMessage && (
          <p className="text-sm text-stone-500">
            {subMessage}
          </p>
        )}
        
        {/* Loading dots */}
        <div className="flex justify-center gap-1 mt-4">
          <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:0ms]" />
          <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:150ms]" />
          <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
