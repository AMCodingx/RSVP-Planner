import type { Id } from '../../../../convex/_generated/dataModel';

export interface Address {
  _id: Id<'addresses'>;
  _creationTime: number;
  houseNumber?: string;
  streetAddress: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  country: string;
  deliveryInstructions?: string;
  createdAt: number;
  userId?: string;
}

export interface CreateAddressInput {
  houseNumber?: string;
  streetAddress: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  country: string;
  deliveryInstructions?: string;
}

export interface UpdateAddressInput {
  id: Id<'addresses'>;
  houseNumber?: string;
  streetAddress?: string;
  city?: string;
  stateProvince?: string;
  postalCode?: string;
  country?: string;
  deliveryInstructions?: string;
}
