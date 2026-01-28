import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { Group, CreateGroupInput, UpdateGroupInput } from '../types';

export function useGroups() {
  const groups = useQuery(api.groups.getAll) as Group[] | undefined;
  const createGroup = useMutation(api.groups.create);
  const updateGroup = useMutation(api.groups.update);
  const deleteGroup = useMutation(api.groups.remove);

  return {
    groups,
    isLoading: groups === undefined,
    createGroup: async (input: CreateGroupInput): Promise<Id<'groups'>> => {
      return createGroup(input);
    },
    updateGroup: async (input: UpdateGroupInput) => {
      const { id, ...updates } = input;
      return updateGroup({ id, ...updates });
    },
    deleteGroup: async (id: Id<'groups'>) => {
      return deleteGroup({ id });
    },
  };
}

export function useGroup(id: Id<'groups'> | null) {
  const group = useQuery(api.groups.getById, id ? { id } : 'skip') as Group | null | undefined;
  
  return {
    group,
    isLoading: group === undefined,
  };
}

export function useGroupWithGuests(id: Id<'groups'> | null) {
  const result = useQuery(api.groups.getGroupWithGuests, id ? { id } : 'skip') as 
    | (Group & { guests: unknown[]; address: unknown })
    | null 
    | undefined;
  
  return {
    group: result,
    guests: result?.guests ?? [],
    address: result?.address,
    isLoading: result === undefined,
  };
}
