import { Loader2, Heart } from 'lucide-react';

export function LoadingStep() {
  return (
    <div className="text-center py-12">
      <div className="relative mx-auto w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
        <div className="absolute inset-0 rounded-full border-t-2 border-rose-400 animate-spin" />
        <Heart className="absolute inset-0 m-auto h-6 w-6 text-rose-300" />
      </div>
      <h3 className="text-lg font-medium text-stone-700 mb-1">
        Loading...
      </h3>
      <p className="text-sm text-stone-400">
        Please wait a moment
      </p>
    </div>
  );
}
