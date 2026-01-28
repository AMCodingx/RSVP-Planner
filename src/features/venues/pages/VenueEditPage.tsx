import { useState, useEffect } from 'react';
import { MapPin, ArrowLeft, Loader2, Clock, FileText, Plus } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useVenues, useVenue } from '../hooks/useVenues';
import { useAddresses } from '../../addresses';

export function VenueEditPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const venueId = searchParams.get('id');
  const isEditing = Boolean(venueId);

  const { createVenue, updateVenue } = useVenues();
  const { venue, isLoading: venueLoading } = useVenue(venueId ? (venueId as import('../../../../convex/_generated/dataModel').Id<'venues'>) : null);
  const { addresses, createAddress } = useAddresses();

  const [name, setName] = useState('');
  const [addressId, setAddressId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // New address form state
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    streetAddress: '',
    houseNumber: '',
    postalCode: '',
    city: '',
    country: 'Netherlands',
  });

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
      let finalAddressId = addressId;
      
      // Create new address if needed
      if (showNewAddress && newAddress.streetAddress && newAddress.postalCode && newAddress.city) {
        finalAddressId = await createAddress({
          streetAddress: newAddress.streetAddress,
          houseNumber: newAddress.houseNumber,
          postalCode: newAddress.postalCode,
          city: newAddress.city,
          country: newAddress.country,
        });
      }

      if (isEditing && venueId) {
        await updateVenue({
          id: venueId as unknown as import('../../../../convex/_generated/dataModel').Id<'venues'>,
          name,
          addressId: finalAddressId ? (finalAddressId as unknown as import('../../../../convex/_generated/dataModel').Id<'addresses'>) : undefined,
          notes: notes || undefined,
        });
      } else {
        await createVenue({
          name,
          addressId: finalAddressId ? (finalAddressId as unknown as import('../../../../convex/_generated/dataModel').Id<'addresses'>) : undefined,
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

  if (isEditing && venueLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/venue')}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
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

      {/* Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Venue Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Venue Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Grand Ballroom, City Hall, Beach Garden"
              className="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
              required
            />
          </div>

          {/* Address Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Address
            </label>
            
            {!showNewAddress ? (
              <div className="space-y-3">
                <select
                  value={addressId}
                  onChange={(e) => {
                    if (e.target.value === 'new') {
                      setShowNewAddress(true);
                      setAddressId('');
                    } else {
                      setAddressId(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Select an address</option>
                  {addresses?.map((address) => (
                    <option key={address._id} value={address._id}>
                      {address.streetAddress} {address.houseNumber}, {address.city}
                    </option>
                  ))}
                  <option value="new">+ Add new address</option>
                </select>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">New Address</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewAddress(false);
                      setNewAddress({
                        streetAddress: '',
                        houseNumber: '',
                        postalCode: '',
                        city: '',
                        country: 'Netherlands',
                      });
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <input
                      type="text"
                      value={newAddress.streetAddress}
                      onChange={(e) => setNewAddress({ ...newAddress, streetAddress: e.target.value })}
                      placeholder="Street Address"
                      className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newAddress.houseNumber}
                      onChange={(e) => setNewAddress({ ...newAddress, houseNumber: e.target.value })}
                      placeholder="Nr"
                      className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                    placeholder="Postal Code"
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                  />
                  <input
                    type="text"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    placeholder="City"
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={newAddress.country}
                  onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                  placeholder="Country"
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Add any notes about this venue (parking, contact person, etc.)"
              className="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button
              type="button"
              onClick={() => navigate('/venue')}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Venue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
