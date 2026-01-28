import type { Id } from '../../../../convex/_generated/dataModel';

export interface Couple {
  _id: Id<'couples'>;
  _creationTime: number;
  authUserId: string;
  partner1FirstName: string;
  partner1LastName: string;
  partner2FirstName: string;
  partner2LastName: string;
  weddingDate?: number;
  createdAt: number;
  userId?: string;
}

export interface CreateCoupleInput {
  partner1FirstName: string;
  partner1LastName: string;
  partner2FirstName: string;
  partner2LastName: string;
  weddingDate?: number;
}

export interface UpdateCoupleInput {
  id: Id<'couples'>;
  partner1FirstName?: string;
  partner1LastName?: string;
  partner2FirstName?: string;
  partner2LastName?: string;
  weddingDate?: number;
}

export interface CoupleDisplayNames {
  partner1FullName: string;
  partner2FullName: string;
  coupleDisplayName: string;
}
