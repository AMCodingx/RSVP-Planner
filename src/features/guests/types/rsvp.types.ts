import type { Id } from '../../../../convex/_generated/dataModel';
import type { RsvpStatus, AgeCategory } from './index';

export interface RsvpGuest {
  _id: Id<'guests'>;
  firstName: string;
  lastName: string;
  rsvpStatus: RsvpStatus;
  ageCategory: AgeCategory;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

export interface GuestUpdate {
  guestId: Id<'guests'>;
  status: RsvpStatus;
  dietaryRestrictions?: string;
  songRequest?: string;
  messageToCouple?: string;
}

export interface RsvpGroupData {
  token: string;
  groupName: string;
  guests: RsvpGuest[];
  rsvpDeadline?: number;
  isDeadlinePassed: boolean;
}

export interface WeddingInfo {
  couple: {
    partner1FirstName: string;
    partner1LastName: string;
    partner2FirstName: string;
    partner2LastName: string;
    weddingDate?: number;
    rsvpDeadline?: number;
  } | null;
  venue: {
    name: string;
    ceremonyStartTime?: number;
  } | null;
}

export type RsvpStep = 'code' | 'loading' | 'form' | 'success' | 'deadline';

export interface RsvpSubmission {
  updates: GuestUpdate[];
  newsletterEmail?: string;
}
