import { Heart } from 'lucide-react';

interface RsvpHeaderProps {
  title?: string;
  subtitle?: string;
}

export function RsvpHeader({ 
  title = "You're Invited!", 
  subtitle = "We would be honored by your presence" 
}: RsvpHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-8 text-center">
      <div className="mx-auto w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
        <Heart className="h-8 w-8 text-white" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
      <p className="text-rose-100 text-sm">{subtitle}</p>
    </div>
  );
}
