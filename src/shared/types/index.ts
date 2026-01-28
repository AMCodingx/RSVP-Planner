// Shared type definitions across the application

export interface BaseEntity {
  _id: string;
  _creationTime: number;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  image?: string;
}

export type RsvpStatus = 'pending' | 'confirmed' | 'declined';
export type AgeCategory = 'adult' | 'child';

export interface LoadingState {
  isLoading: boolean;
  error: Error | null;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
