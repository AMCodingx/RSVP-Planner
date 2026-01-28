import type { Id } from '../../../../convex/_generated/dataModel';

export interface Venue {
  _id: Id<'venues'>;
  _creationTime: number;
  name: string;
  addressId?: Id<'addresses'>;
  ceremonyStartTime?: number;
  receptionStartTime?: number;
  notes?: string;
  createdAt: number;
  userId?: string;
}

export interface CreateVenueInput {
  name: string;
  addressId?: Id<'addresses'>;
  ceremonyStartTime?: number;
  receptionStartTime?: number;
  notes?: string;
}

export interface UpdateVenueInput {
  id: Id<'venues'>;
  name?: string;
  addressId?: Id<'addresses'>;
  ceremonyStartTime?: number;
  receptionStartTime?: number;
  notes?: string;
}
