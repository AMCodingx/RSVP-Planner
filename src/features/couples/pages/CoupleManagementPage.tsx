import { useState } from 'react';
import { Heart, User, Calendar, MapPin, Edit2, Save, X, Users, AlertCircle } from 'lucide-react';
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
      <div className="max-w-full">
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
              <Heart className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                The Happy Couple
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Manage your wedding details and partner information
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-2xl">
          {/* Partners Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-6">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-rose-500" />
                Partners
              </h2>
              
              {couple ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Partner 1 */}
                  <div className="p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl">
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mb-1">Partner 1</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {couple.partner1FirstName} {couple.partner1LastName}
                    </p>
                  </div>

                  {/* Partner 2 */}
                  <div className="p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl">
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mb-1">Partner 2</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {couple.partner2FirstName} {couple.partner2LastName}
                    </p>
                  </div>
                </div>
              ) : isCreating ? (
                <div className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                      <AlertCircle className="h-4 w-4" />
                      {error}
                    </div>
                  )}

                  {/* Partner 1 */}
                  <div className="p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-rose-600 dark:text-rose-400">Partner 1</p>
                      <button
                        onClick={prefillFromUser}
                        className="text-xs text-rose-600 hover:text-rose-700 hover:underline"
                      >
                        Prefill from my account
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={partner1FirstName}
                        onChange={(e) => setPartner1FirstName(e.target.value)}
                        placeholder="First Name"
                        className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                      <input
                        type="text"
                        value={partner1LastName}
                        onChange={(e) => setPartner1LastName(e.target.value)}
                        placeholder="Last Name"
                        className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  {/* Partner 2 */}
                  <div className="p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl space-y-3">
                    <p className="text-sm font-medium text-rose-600 dark:text-rose-400">Partner 2</p>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={partner2FirstName}
                        onChange={(e) => setPartner2FirstName(e.target.value)}
                        placeholder="First Name"
                        className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                      <input
                        type="text"
                        value={partner2LastName}
                        onChange={(e) => setPartner2LastName(e.target.value)}
                        placeholder="Last Name"
                        className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => {
                        setIsCreating(false);
                        setError('');
                        setPartner1FirstName('');
                        setPartner1LastName('');
                        setPartner2FirstName('');
                        setPartner2LastName('');
                      }}
                      className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateCouple}
                      className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all"
                    >
                      Create Couple
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl w-fit mx-auto mb-4">
                    <Users className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    No couple profile yet
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Set up both partners to get started with your wedding planning
                  </p>
                  <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all"
                  >
                    Create Couple Profile
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Wedding Details Card */}
          {couple && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-rose-500" />
                    Wedding Details
                  </h2>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Wedding Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Wedding Date
                    </label>
                    {isEditing ? (
                      <div className="flex items-center gap-3">
                        <input
                          type="date"
                          value={weddingDate}
                          onChange={(e) => setWeddingDate(e.target.value)}
                          className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                        <button
                          onClick={handleSave}
                          className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setWeddingDate(couple?.weddingDate ? new Date(couple.weddingDate).toISOString().split('T')[0] : '');
                          }}
                          className="p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg transition-all"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <p className={cn(
                        'text-gray-900 dark:text-white',
                        !couple?.weddingDate && 'text-gray-400 italic'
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
                    )}
                  </div>

                  {/* Venue Placeholder */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Primary Venue
                    </label>
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                      <MapPin className="h-4 w-4" />
                      <span>Manage venues in the Venues section</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
