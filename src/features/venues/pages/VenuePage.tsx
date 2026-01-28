import { MapPin, Plus, Edit2, Trash2, Clock, Navigation, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVenues } from '../hooks/useVenues';
import { useAddresses } from '../../addresses';
import type { Id } from '../../../../convex/_generated/dataModel';

export function VenuePage() {
  const navigate = useNavigate();
  const { venues, isLoading, deleteVenue } = useVenues();
  const { addresses } = useAddresses();

  const getAddress = (addressId?: Id<'addresses'>) => {
    if (!addressId) return null;
    return addresses?.find(a => a._id === addressId);
  };

  const handleDelete = async (venueId: Id<'venues'>, venueName: string) => {
    if (!confirm(`Delete "${venueName}"?`)) return;
    await deleteVenue(venueId);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
            <MapPin className="h-5 w-5 text-rose-500" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Venues</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Manage your wedding venues and locations
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/venue-edit')}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
        >
          <Plus className="h-4 w-4" />
          Add Venue
        </button>
      </div>

      {/* Content */}
      {venues?.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No venues yet
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
            Add your ceremony and reception venues to keep track of all locations
          </p>
          <button
            onClick={() => navigate('/venue-edit')}
            className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm"
          >
            Add Your First Venue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {venues?.map((venue) => {
            const address = getAddress(venue.addressId);
            return (
              <div
                key={venue._id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Venue Header */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                      <MapPin className="h-5 w-5 text-rose-500" />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/venue-edit?id=${venue._id}`)}
                        className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                        title="Edit venue"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(venue._id, venue.name)}
                        className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                        title="Delete venue"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {venue.name}
                  </h3>
                  
                  {/* Address */}
                  {address ? (
                    <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400 mt-2">
                      <Navigation className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p>{address.streetAddress} {address.houseNumber}</p>
                        <p>{address.postalCode} {address.city}</p>
                        <p>{address.country}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic mt-2">No address set</p>
                  )}
                </div>

                {/* Venue Details */}
                {(venue.ceremonyStartTime || venue.receptionStartTime || venue.notes) && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <div className="space-y-3">
                      {venue.ceremonyStartTime && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-amber-500" />
                          <span className="text-gray-600 dark:text-gray-400">
                            Ceremony: {new Date(venue.ceremonyStartTime).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}
                      {venue.receptionStartTime && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-blue-500" />
                          <span className="text-gray-600 dark:text-gray-400">
                            Reception: {new Date(venue.receptionStartTime).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}
                      {venue.notes && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                          {venue.notes}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Map Link (if address exists) */}
                {address && (
                  <div className="px-5 py-3 bg-gray-50 dark:bg-gray-700/30 border-t border-gray-100 dark:border-gray-700">
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(
                        `${address.streetAddress} ${address.houseNumber || ''}, ${address.postalCode} ${address.city}, ${address.country}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-sm text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-medium"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open in Google Maps
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
