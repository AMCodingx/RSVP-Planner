import { Heart, Sparkles } from 'lucide-react';

interface RsvpHeaderProps {
  title?: string;
  subtitle?: string;
}

export function RsvpHeader({ 
  title = "You're Invited!", 
  subtitle = "We would be honored by your presence" 
}: RsvpHeaderProps) {
  return (
    <div className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 50%, rgb(200 150 130) 100%)'
      }}>
      {/* Decorative pattern overlay */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5 L35 25 L55 30 L35 35 L30 55 L25 35 L5 30 L25 25 Z' fill='white' fill-opacity='0.5'/%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
      
      {/* Decorative hearts */}
      <Heart className="absolute top-4 left-6 h-4 w-4 text-white/30" />
      <Heart className="absolute bottom-4 right-8 h-3 w-3 text-white/20" />
      <Heart className="absolute top-8 right-12 h-2 w-2 text-white/25" />
      
      <div className="relative z-10 p-8 sm:p-10 text-center">
        <div className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}>
          <Heart className="h-10 w-10 text-white" fill="white" fillOpacity={0.3} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          {title}
        </h1>
        <p className="text-rose-100 text-sm flex items-center justify-center gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          {subtitle}
          <Sparkles className="h-3.5 w-3.5" />
        </p>
      </div>
      
      {/* Bottom wave decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-4 overflow-hidden">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute bottom-0 w-full h-8">
          <path d="M0,60 C150,100 350,20 600,60 C850,100 1050,20 1200,60 L1200,120 L0,120 Z" 
            fill="rgba(255, 253, 250, 1)" />
        </svg>
      </div>
    </div>
  );
}
