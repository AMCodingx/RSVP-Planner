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
