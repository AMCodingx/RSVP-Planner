import { useState, useEffect } from 'react';
import { MapPin, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useVenues, useVenue } from '../hooks/useVenues';
import { useAddresses } from '../../addresses';
import { cn } from '../../../shared/lib/utils';

export function VenueEditPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const venueId = searchParams.get('id');
  const isEditing = Boolean(venueId);

  const { createVenue, updateVenue } = useVenues();
  const { venue } = useVenue(venueId ? (venueId as import('../../../../convex/_generated/dataModel').Id<'venues'>) : null);
  const { addresses } = useAddresses();

  const [name, setName] = useState('');
  const [addressId, setAddressId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (venue) {
      setName(venue.name);
      setAddressId(venue.addressId || '');
      setNotes(venue.notes || '');
    }
  }, [venue]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditing && venueId) {
        await updateVenue({
          id: venueId as unknown as import('../../../../convex/_generated/dataModel').Id<'venues'>,
          name,
          addressId: addressId ? (addressId as unknown as import('../../../../convex/_generated/dataModel').Id<'addresses'>) : undefined,
          notes: notes || undefined,
        });
      } else {
        await createVenue({
          name,
          addressId: addressId ? (addressId as unknown as import('../../../../convex/_generated/dataModel').Id<'addresses'>) : undefined,
          notes: notes || undefined,
        });
      }
      navigate('/venue');
    } catch (error) {
      console.error('Failed to save venue:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && !venue) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  return (
    <div className="max-w-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/venue')}
              className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
              <MapPin className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                {isEditing ? 'Edit Venue' : 'Add Venue'}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {isEditing ? 'Update venue details' : 'Create a new wedding venue'}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-2xl bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Venue Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                placeholder="Enter venue name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Address
              </label>
              <select
                value={addressId}
                onChange={(e) => setAddressId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
              >
                <option value="">Select an address</option>
                {addresses?.map((address) => (
                  <option key={address._id} value={address._id}>
                    {address.streetAddress}, {address.city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                placeholder="Add any additional notes about this venue"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate('/venue')}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  'px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors font-medium flex items-center gap-2',
                  isSubmitting && 'opacity-70 cursor-not-allowed'
                )}
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEditing ? 'Save Changes' : 'Create Venue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
