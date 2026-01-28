import { useState } from 'react';
import { Heart, User, Calendar, MapPin, Edit2, Save, X, Users, AlertCircle, ChevronRight, Sparkles, Gem, Flower2 } from 'lucide-react';
import { useCurrentUser, useCurrentCouple } from '../../auth';
import { useCouples } from '../hooks/useCouples';
import { cn } from '../../../shared/lib/utils';

export function CoupleManagementPage() {
  const { user, isLoading: isLoadingUser } = useCurrentUser();
  const { couple, isLoading: isLoadingCouple } = useCurrentCouple();
  const { createCouple, updateCouple } = useCouples();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [weddingDate, setWeddingDate] = useState(couple?.weddingDate ? new Date(couple.weddingDate).toISOString().split('T')[0] : '');
  const [error, setError] = useState('');
  
  // Form state for creating couple
  const [partner1FirstName, setPartner1FirstName] = useState('');
  const [partner1LastName, setPartner1LastName] = useState('');
  const [partner2FirstName, setPartner2FirstName] = useState('');
  const [partner2LastName, setPartner2LastName] = useState('');

  const isLoading = isLoadingUser || isLoadingCouple;

  const handleSave = async () => {
    if (!couple) return;
    
    const timestamp = weddingDate ? new Date(weddingDate).getTime() : undefined;
    await updateCouple({
      id: couple._id,
      weddingDate: timestamp,
    });
    setIsEditing(false);
  };

  const validateForm = (): boolean => {
    setError('');
    
    if (!partner1FirstName.trim() || !partner1LastName.trim()) {
      setError('Partner 1 first and last name are required');
      return false;
    }
    
    if (!partner2FirstName.trim() || !partner2LastName.trim()) {
      setError('Partner 2 first and last name are required');
      return false;
    }
    
    return true;
  };

  const handleCreateCouple = async () => {
    if (!validateForm()) return;
    
    await createCouple({
      partner1FirstName: partner1FirstName.trim(),
      partner1LastName: partner1LastName.trim(),
      partner2FirstName: partner2FirstName.trim(),
      partner2LastName: partner2LastName.trim(),
    });
    
    setIsCreating(false);
  };

  const prefillFromUser = () => {
    if (user?.name) {
      const names = user.name.split(' ');
      setPartner1FirstName(names[0] || '');
      setPartner1LastName(names.slice(1).join(' ') || '');
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center py-20">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
            <div className="absolute inset-0 rounded-full border-t-2 border-rose-400 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
              boxShadow: '0 8px 25px rgb(200 130 130 / 0.35)'
            }}>
            <Heart className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold gradient-text-romantic">The Happy Couple</h1>
            <p className="text-sm text-stone-500 mt-1 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Manage your wedding details and partner information
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      {couple ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Partners Card */}
          <div className="xl:col-span-2 romantic-card p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-stone-700 flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                <Users className="h-5 w-5 text-rose-400" />
                Partners
              </h2>
              <span className="text-xs text-stone-400 bg-stone-100 px-3 py-1 rounded-full">Names cannot be changed</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Partner 1 */}
              <div className="p-6 rounded-2xl relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, rgb(252 235 235) 0%, rgb(245 225 225) 100%)',
                  border: '1px solid rgb(235 210 210)'
                }}>
                <div className="absolute top-4 right-4">
                  <Flower2 className="h-5 w-5 text-rose-300" />
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, rgb(200 150 150) 0%, rgb(180 120 120) 100%)',
                      boxShadow: '0 4px 15px rgb(200 150 150 / 0.3)'
                    }}>
                    <User className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-rose-600 font-medium uppercase tracking-wider">Partner 1</p>
                    <p className="text-xl font-bold text-stone-700 mt-0.5">
                      {couple.partner1FirstName} {couple.partner1LastName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Partner 2 */}
              <div className="p-6 rounded-2xl relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, rgb(235 240 250) 0%, rgb(225 230 245) 100%)',
                  border: '1px solid rgb(210 215 235)'
                }}>
                <div className="absolute top-4 right-4">
                  <Flower2 className="h-5 w-5 text-blue-300" />
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, rgb(150 160 200) 0%, rgb(130 140 180) 100%)',
                      boxShadow: '0 4px 15px rgb(150 160 200 / 0.3)'
                    }}>
                    <User className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">Partner 2</p>
                    <p className="text-xl font-bold text-stone-700 mt-0.5">
                      {couple.partner2FirstName} {couple.partner2LastName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative divider */}
            <div className="floral-divider my-8 text-rose-300">
              <Heart className="h-4 w-4" />
            </div>

            {/* Days until wedding */}
            {couple?.weddingDate && (
              <div className="p-6 rounded-2xl text-center"
                style={{
                  background: 'linear-gradient(135deg, rgb(252 245 235) 0%, rgb(245 235 220) 100%)',
                  border: '1px solid rgb(235 220 200)'
                }}>
                <div className="flex items-center justify-center gap-4">
                  <div className="text-5xl font-bold text-amber-600">
                    {Math.max(0, Math.ceil((couple.weddingDate - Date.now()) / (1000 * 60 * 60 * 24)))}
                  </div>
                  <div className="text-left">
                    <div className="text-sm text-stone-600 font-medium">days until</div>
                    <div className="text-lg text-stone-700 font-semibold">your wedding</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Wedding Details Card */}
          <div className="romantic-card p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-stone-700 flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                <Calendar className="h-5 w-5 text-rose-400" />
                Wedding Details
              </h2>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-stone-600 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Wedding Date */}
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-2">
                  Wedding Date
                </label>
                {isEditing ? (
                  <div className="flex items-center gap-3 flex-wrap">
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="input-romantic"
                    />
                    <button
                      onClick={handleSave}
                      className="btn-romantic btn-primary-romantic"
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setWeddingDate(couple?.weddingDate ? new Date(couple.weddingDate).toISOString().split('T')[0] : '');
                      }}
                      className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50/50">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgb(245 235 220) 0%, rgb(240 225 205) 100%)',
                        border: '1px solid rgb(230 215 195)'
                      }}>
                      <Sparkles className="h-6 w-6 text-amber-500" />
                    </div>
                    <p className={cn(
                      'text-stone-700 font-medium text-lg',
                      !couple?.weddingDate && 'text-stone-400 italic font-normal'
                    )}>
                      {couple?.weddingDate
                        ? new Date(couple.weddingDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                        : 'Not set yet'}
                    </p>
                  </div>
                )}
              </div>

              {/* Venue Link */}
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-2">
                  Venue
                </label>
                <a 
                  href="/venue"
                  className="flex items-center gap-3 p-4 rounded-xl transition-all group"
                  style={{
                    background: 'linear-gradient(145deg, rgb(252 248 243) 0%, rgb(245 240 235) 100%)',
                    border: '1px solid rgb(230 220 210)',
                    boxShadow: '3px 3px 8px rgb(220 210 200 / 0.2), -3px -3px 8px rgb(255 255 255 / 0.5)'
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white">
                    <MapPin className="h-5 w-5 text-stone-400 group-hover:text-rose-400 transition-colors" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-stone-700">
                      Manage Venues
                    </p>
                    <p className="text-xs text-stone-400">
                      Add or edit your wedding venues
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-stone-400 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : isCreating ? (
        /* Create Couple Form */
        <div className="romantic-card p-6 sm:p-8 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-stone-700 mb-6" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Create Couple Profile
          </h2>
          
          {error && (
            <div className="mb-6 p-4 rounded-xl flex items-center gap-3 text-sm"
              style={{
                background: 'linear-gradient(135deg, rgb(252 235 235) 0%, rgb(245 225 225) 100%)',
                border: '1px solid rgb(235 200 200)'
              }}>
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Partner 1 */}
            <div className="p-6 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgb(252 240 240) 0%, rgb(245 230 230) 100%)',
                border: '1px solid rgb(235 215 215)'
              }}>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-rose-700 uppercase tracking-wider flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Partner 1
                </p>
                <button
                  onClick={prefillFromUser}
                  className="text-xs text-rose-600 hover:text-rose-700 hover:underline"
                >
                  Prefill from my account
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  value={partner1FirstName}
                  onChange={(e) => setPartner1FirstName(e.target.value)}
                  placeholder="First Name"
                  className="input-romantic"
                />
                <input
                  type="text"
                  value={partner1LastName}
                  onChange={(e) => setPartner1LastName(e.target.value)}
                  placeholder="Last Name"
                  className="input-romantic"
                />
              </div>
            </div>

            {/* Partner 2 */}
            <div className="p-6 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgb(240 243 252) 0%, rgb(230 235 245) 100%)',
                border: '1px solid rgb(215 220 235)'
              }}>
              <p className="text-sm font-semibold text-blue-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Partner 2
              </p>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  value={partner2FirstName}
                  onChange={(e) => setPartner2FirstName(e.target.value)}
                  placeholder="First Name"
                  className="input-romantic"
                />
                <input
                  type="text"
                  value={partner2LastName}
                  onChange={(e) => setPartner2LastName(e.target.value)}
                  placeholder="Last Name"
                  className="input-romantic"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-stone-200/50">
              <button
                onClick={() => {
                  setIsCreating(false);
                  setError('');
                  setPartner1FirstName('');
                  setPartner1LastName('');
                  setPartner2FirstName('');
                  setPartner2LastName('');
                }}
                className="btn-romantic btn-secondary-romantic"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCouple}
                className="btn-romantic btn-primary-romantic"
              >
                Create Profile
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="romantic-card p-8 sm:p-12 text-center max-w-2xl mx-auto">
          {/* Decorative illustration */}
          <div className="relative w-32 h-32 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full opacity-10"
              style={{
                background: 'radial-gradient(circle, rgb(200 150 130) 0%, transparent 70%)'
              }} />
            <div className="absolute inset-3 rounded-full opacity-20"
              style={{
                background: 'radial-gradient(circle, rgb(200 130 130) 0%, transparent 70%)'
              }} />
            <div className="absolute inset-6 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(145deg, rgb(252 248 243) 0%, rgb(245 240 235) 100%)',
                boxShadow: 'inset 3px 3px 8px rgb(220 210 200 / 0.4), inset -3px -3px 8px rgb(255 255 255 / 0.8)'
              }}>
              <Gem className="h-10 w-10 text-rose-400" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-stone-700 mb-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            No Couple Profile Yet
          </h2>
          <p className="text-stone-500 mb-8 max-w-md mx-auto leading-relaxed">
            Set up both partners to get started with your wedding planning journey
          </p>
          <button
            onClick={() => setIsCreating(true)}
            className="btn-romantic btn-primary-romantic"
          >
            Create Couple Profile
          </button>
        </div>
      )}
    </div>
  );
}
