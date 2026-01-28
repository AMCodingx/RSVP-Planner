import { Users, Heart, ArrowRight } from 'lucide-react';

interface GuestEmptyStateProps {
  onAddClick: () => void;
}

export function GuestEmptyState({ onAddClick }: GuestEmptyStateProps) {
  return (
    <div className="romantic-card p-8 sm:p-12 text-center">
      {/* Decorative illustration */}
      <div className="relative w-32 h-32 mx-auto mb-8">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgb(200 150 130) 0%, transparent 70%)'
          }} />
        {/* Middle ring */}
        <div className="absolute inset-3 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgb(200 130 130) 0%, transparent 70%)'
          }} />
        {/* Inner content */}
        <div className="absolute inset-6 rounded-full flex items-center justify-center"
          style={{
            background: 'linear-gradient(145deg, rgb(252 248 243) 0%, rgb(245 240 235) 100%)',
            boxShadow: 'inset 3px 3px 8px rgb(220 210 200 / 0.4), inset -3px -3px 8px rgb(255 255 255 / 0.8)'
          }}>
          <Users className="h-10 w-10 text-rose-400" />
        </div>
        {/* Floating hearts decoration */}
        <Heart className="absolute top-0 right-2 h-4 w-4 text-rose-300 animate-pulse" />
        <Heart className="absolute bottom-2 left-0 h-3 w-3 text-rose-300 animate-pulse delay-300" />
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-stone-700 mb-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        No Guests Yet
      </h2>
      
      <p className="text-stone-500 mb-8 max-w-md mx-auto leading-relaxed">
        Your guest list is empty. Start by creating your first invitation group 
        and add family members or friends who will receive invitations together.
      </p>

      <button
        onClick={onAddClick}
        className="btn-romantic btn-primary-romantic group"
      >
        <span>Add Your First Group</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>

      <div className="mt-8 pt-6 border-t border-stone-200/50">
        <p className="text-xs text-stone-400 flex items-center justify-center gap-2">
          <span className="w-8 h-px bg-stone-300" />
          Each group gets a unique RSVP code
          <span className="w-8 h-px bg-stone-300" />
        </p>
      </div>
    </div>
  );
}
