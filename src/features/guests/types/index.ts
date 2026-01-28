import type { Id } from '../../../../convex/_generated/dataModel';

export type RsvpStatus = 'pending' | 'confirmed' | 'declined';
export type AgeCategory = 'adult' | 'child';

export interface Guest {
  _id: Id<'guests'>;
  _creationTime: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  ageCategory: AgeCategory;
  groupId?: Id<'groups'>;
  rsvpStatus: RsvpStatus;
  invitedBy?: string;
  specialNotes?: string;
  createdAt: number;
  userId?: string;
  isPrimaryContact?: boolean;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

export interface CreateGuestInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  ageCategory: AgeCategory;
  groupId?: Id<'groups'>;
  invitedBy?: string;
  specialNotes?: string;
  isPrimaryContact?: boolean;
}

export interface UpdateGuestInput {
  id: Id<'guests'>;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  ageCategory?: AgeCategory;
  groupId?: Id<'groups'>;
  rsvpStatus?: RsvpStatus;
  invitedBy?: string;
  specialNotes?: string;
  isPrimaryContact?: boolean;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

export interface GuestFilters {
  searchTerm: string;
  statusFilter: RsvpStatus | 'all';
}

export interface GuestStats {
  total: number;
  confirmed: number;
  pending: number;
  declined: number;
  adults: number;
  children: number;
}

// Group-related types
export interface InvitationGroup {
  _id: Id<'groups'>;
  _creationTime: number;
  name: string;
  addressId?: Id<'addresses'>;
  rsvpCode: string;
  rsvpToken: string;
  qrCodeUrl?: string;
  invitedByUserId?: string;
  createdAt: number;
  userId?: string;
}

export interface CreateGroupInput {
  name: string;
  addressId?: Id<'addresses'>;
  invitedByUserId?: string;
}

export interface CreateGroupWithGuestsInput {
  groupName: string;
  addressId?: Id<'addresses'>;
  invitedByUserId?: string;
  guests: Array<{
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    ageCategory: AgeCategory;
    isPrimaryContact?: boolean;
  }>;
}

export interface GroupWithGuests extends InvitationGroup {
  guests: Guest[];
  address?: {
    streetAddress: string;
    houseNumber?: string;
    postalCode: string;
    city: string;
    country: string;
  } | null;
}
