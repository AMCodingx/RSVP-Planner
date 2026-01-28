import { Loader2 } from 'lucide-react';

interface LoadingStepProps {
  message?: string;
}

export function LoadingStep({ message = 'Finding your invitation...' }: LoadingStepProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="h-8 w-8 text-rose-500 animate-spin mb-4" />
      <p className="text-gray-600 dark:text-gray-400">{message}</p>
    </div>
  );
}
