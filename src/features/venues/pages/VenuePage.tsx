import { MapPin, Plus, Edit2, Trash2, Clock, Navigation, ExternalLink, Heart, Sparkles, Building2 } from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)',
              boxShadow: '0 8px 25px rgb(200 130 130 / 0.35)'
            }}>
            <MapPin className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold gradient-text-romantic">Wedding Venues</h1>
            <p className="text-sm text-stone-500 mt-1 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Manage your ceremony and reception locations
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/venue-edit')}
          className="btn-romantic btn-primary-romantic self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Venue
        </button>
      </div>

      {/* Content */}
      {venues?.length === 0 ? (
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
              <Building2 className="h-10 w-10 text-stone-400" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-stone-700 mb-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            No Venues Yet
          </h2>
          <p className="text-stone-500 mb-8 max-w-md mx-auto leading-relaxed">
            Add your ceremony and reception venues to keep track of all locations 
            and share them with your guests
          </p>
          <button
            onClick={() => navigate('/venue-edit')}
            className="btn-romantic btn-primary-romantic"
          >
            <Plus className="h-4 w-4" />
            Add Your First Venue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {venues?.map((venue) => {
            const address = getAddress(venue.addressId);
            return (
              <div
                key={venue._id}
                className="romantic-card overflow-hidden group"
              >
                {/* Venue Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgb(245 235 220) 0%, rgb(240 225 205) 100%)',
                        border: '1px solid rgb(230 215 195)'
                      }}>
                      <MapPin className="h-6 w-6 text-amber-600" />
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => navigate(`/venue-edit?id=${venue._id}`)}
                        className="p-2 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title="Edit venue"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(venue._id, venue.name)}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete venue"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-stone-700 mb-1" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    {venue.name}
                  </h3>
                  
                  {/* Address */}
                  {address ? (
                    <div className="flex items-start gap-3 text-sm text-stone-500 mt-3">
                      <Navigation className="h-4 w-4 mt-0.5 flex-shrink-0 text-rose-400" />
                      <div className="leading-relaxed">
                        <p>{address.streetAddress} {address.houseNumber}</p>
                        <p>{address.postalCode} {address.city}</p>
                        <p>{address.country}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-stone-400 italic mt-3">No address set</p>
                  )}
                </div>

                {/* Venue Details */}
                {(venue.ceremonyStartTime || venue.receptionStartTime || venue.notes) && (
                  <div className="px-6 pb-4 border-t border-stone-200/50">
                    <div className="space-y-3 pt-4">
                      {venue.ceremonyStartTime && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-50">
                            <Clock className="h-4 w-4 text-amber-500" />
                          </div>
                          <div>
                            <p className="text-xs text-stone-400 uppercase tracking-wider">Ceremony</p>
                            <p className="text-stone-600">
                              {new Date(venue.ceremonyStartTime).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      )}
                      {venue.receptionStartTime && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-rose-50">
                            <Clock className="h-4 w-4 text-rose-500" />
                          </div>
                          <div>
                            <p className="text-xs text-stone-400 uppercase tracking-wider">Reception</p>
                            <p className="text-stone-600">
                              {new Date(venue.receptionStartTime).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      )}
                      {venue.notes && (
                        <p className="text-sm text-stone-500 mt-2 p-3 rounded-xl bg-stone-50/50 italic">
                          "{venue.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Map Link (if address exists) */}
                {address && (
                  <div className="px-6 py-4 border-t border-stone-200/50">
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(
                        `${address.streetAddress} ${address.houseNumber || ''}, ${address.postalCode} ${address.city}, ${address.country}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-sm font-medium text-rose-500 hover:text-rose-600 transition-colors"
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
