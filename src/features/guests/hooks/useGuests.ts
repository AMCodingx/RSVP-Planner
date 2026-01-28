import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { Guest, CreateGuestInput, UpdateGuestInput } from '../types';

export function useGuests() {
  const guests = useQuery(api.guests.getAll) as Guest[] | undefined;
  const createGuest = useMutation(api.guests.create);
  const updateGuest = useMutation(api.guests.update);
  const deleteGuest = useMutation(api.guests.remove);
  const updateRsvpStatus = useMutation(api.guests.updateRsvpStatus);

  return {
    guests,
    isLoading: guests === undefined,
    createGuest: async (input: CreateGuestInput) => {
      return createGuest({
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        ageCategory: input.ageCategory,
        groupId: input.groupId,
        invitedBy: input.invitedBy,
        specialNotes: input.specialNotes,
      });
    },
    updateGuest: async (input: UpdateGuestInput) => {
      const { id, ...updates } = input;
      return updateGuest({ id, ...updates });
    },
    deleteGuest: async (id: Id<'guests'>) => {
      return deleteGuest({ id });
    },
    updateRsvpStatus: async (id: Id<'guests'>, status: 'pending' | 'confirmed' | 'declined') => {
      return updateRsvpStatus({ id, rsvpStatus: status });
    },
  };
}

export function useGuest(id: Id<'guests'> | null) {
  const guest = useQuery(api.guests.getById, id ? { id } : 'skip') as Guest | null | undefined;
  
  return {
    guest,
    isLoading: guest === undefined,
  };
}

export function useGuestsByGroup(groupId: Id<'groups'> | null) {
  const guests = useQuery(api.guests.getByGroupId, groupId ? { groupId } : 'skip') as Guest[] | undefined;
  
  return {
    guests,
    isLoading: guests === undefined,
  };
}
