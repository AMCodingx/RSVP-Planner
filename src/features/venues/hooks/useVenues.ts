import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { Venue, CreateVenueInput, UpdateVenueInput } from '../types';

export function useVenues() {
  const venues = useQuery(api.venues.getAll) as Venue[] | undefined;
  const createVenue = useMutation(api.venues.create);
  const updateVenue = useMutation(api.venues.update);
  const deleteVenue = useMutation(api.venues.remove);

  return {
    venues,
    isLoading: venues === undefined,
    createVenue: async (input: CreateVenueInput): Promise<Id<'venues'>> => {
      return createVenue(input);
    },
    updateVenue: async (input: UpdateVenueInput) => {
      const { id, ...updates } = input;
      return updateVenue({ id, ...updates });
    },
    deleteVenue: async (id: Id<'venues'>) => {
      return deleteVenue({ id });
    },
  };
}

export function useVenue(id: Id<'venues'> | null) {
  const venue = useQuery(api.venues.getById, id ? { id } : 'skip') as Venue | null | undefined;
  
  return {
    venue,
    isLoading: venue === undefined,
  };
}
