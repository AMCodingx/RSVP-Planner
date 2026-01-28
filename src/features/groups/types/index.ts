import type { Id } from '../../../../convex/_generated/dataModel';

export interface Group {
  _id: Id<'groups'>;
  _creationTime: number;
  name: string;
  addressId?: Id<'addresses'>;
  qrCodeGenerated: boolean;
  qrCodeUrl?: string;
  createdAt: number;
  userId?: string;
}

export interface CreateGroupInput {
  name: string;
  addressId?: Id<'addresses'>;
  qrCodeUrl?: string;
}

export interface UpdateGroupInput {
  id: Id<'groups'>;
  name?: string;
  addressId?: Id<'addresses'>;
  qrCodeGenerated?: boolean;
  qrCodeUrl?: string;
}
