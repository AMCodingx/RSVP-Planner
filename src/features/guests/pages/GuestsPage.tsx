import { Users, Heart } from 'lucide-react';
import { GuestOverviewTable } from '../components/GuestOverviewTable';

export function GuestsPage() {
  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
              boxShadow: '0 8px 25px rgb(200 130 130 / 0.35)'
            }}>
            <Users className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold gradient-text-romantic">Guest Management</h1>
            <p className="text-sm text-stone-500 mt-1 flex items-center gap-2">
              <Heart className="h-3.5 w-3.5 text-rose-400" />
              Manage your wedding guest list, track RSVPs, and organize invitations
            </p>
          </div>
        </div>
      </div>

      <GuestOverviewTable />
    </div>
  );
}
