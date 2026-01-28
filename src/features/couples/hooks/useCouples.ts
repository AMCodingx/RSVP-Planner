import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { Couple, CreateCoupleInput, UpdateCoupleInput } from '../types';

export function useCouples() {
  const couples = useQuery(api.couples.getAll) as Couple[] | undefined;
  const createCouple = useMutation(api.couples.create);
  const updateCouple = useMutation(api.couples.update);
  const deleteCouple = useMutation(api.couples.remove);

  return {
    couples,
    isLoading: couples === undefined,
    createCouple: async (input: CreateCoupleInput): Promise<Id<'couples'>> => {
      return createCouple(input);
    },
    updateCouple: async (input: UpdateCoupleInput) => {
      const { id, ...updates } = input;
      return updateCouple({ id, ...updates });
    },
    deleteCouple: async (id: Id<'couples'>) => {
      return deleteCouple({ id });
    },
  };
}

export function useCouple(id: Id<'couples'> | null) {
  const couple = useQuery(api.couples.getById, id ? { id } : 'skip') as Couple | null | undefined;
  
  return {
    couple,
    isLoading: couple === undefined,
  };
}

export function useCoupleByAuthUserId(authUserId: string | null) {
  const couple = useQuery(
    api.couples.getByAuthUserId, 
    authUserId ? { authUserId } : 'skip'
  ) as Couple | null | undefined;
  
  return {
    couple,
    isLoading: couple === undefined,
  };
}

export function useCoupleCount() {
  const count = useQuery(api.couples.getCount) as number | undefined;
  
  return {
    count: count ?? 0,
    isLoading: count === undefined,
  };
}
