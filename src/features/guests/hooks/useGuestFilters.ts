import { useState, useMemo } from 'react';
import type { Guest, RsvpStatus } from '../types';

export function useGuestFilters(guests: Guest[] | undefined) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RsvpStatus | 'all'>('all');

  const filteredGuests = useMemo(() => {
    if (!guests) return [];
    
    return guests.filter((guest) => {
      const matchesSearch =
        guest.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (guest.email?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      
      const matchesStatus = statusFilter === 'all' || guest.rsvpStatus === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [guests, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    if (!guests) {
      return { total: 0, confirmed: 0, pending: 0, declined: 0, adults: 0, children: 0 };
    }
    
    return {
      total: guests.length,
      confirmed: guests.filter((g) => g.rsvpStatus === 'confirmed').length,
      pending: guests.filter((g) => g.rsvpStatus === 'pending').length,
      declined: guests.filter((g) => g.rsvpStatus === 'declined').length,
      adults: guests.filter((g) => g.ageCategory === 'adult').length,
      children: guests.filter((g) => g.ageCategory === 'child').length,
    };
  }, [guests]);

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredGuests,
    stats,
  };
}
