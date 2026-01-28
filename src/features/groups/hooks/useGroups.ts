import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { 
  InvitationGroup, 
  CreateGroupInput, 
  CreateGroupWithGuestsInput,
  GroupWithGuests,
  Guest,
  AgeCategory 
} from '../../guests/types';

export function useGroups() {
  const groups = useQuery(api.groups.getAll) as InvitationGroup[] | undefined;
  const createGroup = useMutation(api.groups.create);
  const createGroupWithGuests = useMutation(api.groups.createWithGuests);
  const updateGroup = useMutation(api.groups.update);
  const updateGroupWithGuests = useMutation(api.groups.updateWithGuests);
  const deleteGroup = useMutation(api.groups.remove);

  return {
    groups,
    isLoading: groups === undefined,
    createGroup: async (input: CreateGroupInput): Promise<{ groupId: string; rsvpCode: string }> => {
      return createGroup(input) as Promise<{ groupId: string; rsvpCode: string }>;
    },
    createGroupWithGuests: async (input: CreateGroupWithGuestsInput): Promise<{ groupId: string; rsvpCode: string; guestIds: string[] }> => {
      return createGroupWithGuests(input) as Promise<{ groupId: string; rsvpCode: string; guestIds: string[] }>;
    },
    updateGroup: async (input: { id: Id<'groups'> } & Partial<CreateGroupInput>) => {
      const { id, ...updates } = input;
      return updateGroup({ id, ...updates });
    },
    updateGroupWithGuests: async (input: {
      groupId: Id<'groups'>;
      groupName: string;
      addressId?: Id<'addresses'>;
      invitedByUserId?: string;
      guests: Array<{
        id?: Id<'guests'>;
        firstName: string;
        lastName: string;
        email?: string;
        phone?: string;
        ageCategory: AgeCategory;
        isPrimaryContact?: boolean;
      }>;
    }) => {
      return updateGroupWithGuests(input);
    },
    deleteGroup: async (id: Id<'groups'>) => {
      return deleteGroup({ id });
    },
  };
}

export function useGroup(id: Id<'groups'> | null) {
  const group = useQuery(api.groups.getById, id ? { id } : 'skip') as InvitationGroup | null | undefined;
  
  return {
    group,
    isLoading: group === undefined,
  };
}

export function useGroupWithGuests(id: Id<'groups'> | null) {
  const result = useQuery(api.groups.getGroupWithGuests, id ? { id } : 'skip') as GroupWithGuests | null | undefined;
  
  return {
    group: result,
    isLoading: result === undefined,
  };
}

export function useGroupGuests(groupId: Id<'groups'> | null) {
  const guests = useQuery(api.groups.getGuestsInGroup, groupId ? { groupId } : 'skip') as Guest[] | undefined;
  
  return {
    guests,
    isLoading: guests === undefined,
  };
}

export function useVerifyRsvpCode(code: string | null) {
  const result = useQuery(api.groups.verifyRsvpCode, code ? { code } : 'skip');
  
  return {
    verification: result,
    isLoading: result === undefined,
    isValid: !!result,
  };
}
