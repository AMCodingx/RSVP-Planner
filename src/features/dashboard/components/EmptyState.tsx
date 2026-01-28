import { Heart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function EmptyState() {
  const navigate = useNavigate();

  return (
    <div className="romantic-card p-8 sm:p-12 text-center max-w-2xl mx-auto">
      {/* Decorative illustration */}
      <div className="relative w-28 h-28 mx-auto mb-8">
        <div className="absolute inset-0 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgb(200 150 130) 0%, transparent 70%)'
          }} />
        <div className="absolute inset-2 rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, rgb(200 130 130) 0%, transparent 70%)'
          }} />
        <div className="absolute inset-4 rounded-full flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgb(252 248 243) 0%, rgb(245 240 235) 100%)',
            boxShadow: 'inset 3px 3px 8px rgb(220 210 200 / 0.4), inset -3px -3px 8px rgb(255 255 255 / 0.8)'
          }}>
          <Heart className="h-10 w-10 text-rose-400" />
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-stone-700 mb-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        Begin Your Wedding Journey
      </h2>
      
      <p className="text-stone-500 mb-8 max-w-md mx-auto leading-relaxed">
        Your dashboard is waiting to come alive with your guest list. 
        Start by adding your first invitation group to track RSVPs and celebrate each response.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={() => navigate('/guests')}
          className="btn-romantic btn-primary-romantic w-full sm:w-auto group"
        >
          <span>Add Your First Guests</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      <div className="mt-8 pt-6 border-t border-stone-200/50">
        <p className="text-xs text-stone-400 flex items-center justify-center gap-2">
          <span className="w-8 h-px bg-stone-300" />
          Let the celebrations begin
          <span className="w-8 h-px bg-stone-300" />
        </p>
      </div>
    </div>
  );
}
