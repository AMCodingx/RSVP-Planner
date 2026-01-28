import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { Address, CreateAddressInput } from '../types';

export function useAddresses() {
  const addresses = useQuery(api.addresses.getAll) as Address[] | undefined;
  const createAddress = useMutation(api.addresses.create);
  const updateAddress = useMutation(api.addresses.update);
  const deleteAddress = useMutation(api.addresses.remove);

  return {
    addresses,
    isLoading: addresses === undefined,
    createAddress: async (input: CreateAddressInput): Promise<Id<'addresses'>> => {
      return createAddress(input) as Promise<Id<'addresses'>>;
    },
    updateAddress: async (input: { id: Id<'addresses'> } & Partial<CreateAddressInput>) => {
      const { id, ...updates } = input;
      return updateAddress({ id, ...updates });
    },
    deleteAddress: async (id: Id<'addresses'>) => {
      return deleteAddress({ id });
    },
  };
}

export function useAddress(id: Id<'addresses'> | null) {
  const address = useQuery(api.addresses.getById, id ? { id } : 'skip') as Address | null | undefined;
  
  return {
    address,
    isLoading: address === undefined,
  };
}
