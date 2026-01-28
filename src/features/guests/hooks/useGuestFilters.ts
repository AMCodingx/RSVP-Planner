import { useState, useMemo, useCallback } from 'react';
import type { Guest, RsvpStatus, InvitationGroup } from '../types';

export function useGuestFilters(
  groups: InvitationGroup[] | undefined,
  guests: Guest[] | undefined
) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RsvpStatus | 'all'>('all');
  const [ageFilter, setAgeFilter] = useState<'all' | 'adult' | 'child'>('all');

  // Filter groups based on search and filters
  const filteredGroups = useMemo(() => {
    if (!groups) return [];
    if (!searchTerm && statusFilter === 'all' && ageFilter === 'all') return groups;

    const searchLower = searchTerm.toLowerCase();

    return groups.filter((group) => {
      const groupGuests = guests?.filter(g => g.groupId === group._id) || [];

      // Search by group name or guest names
      const matchesSearch = searchTerm === '' || 
        group.name.toLowerCase().includes(searchLower) ||
        group.rsvpCode.toLowerCase().includes(searchLower) ||
        groupGuests.some(guest => 
          guest.firstName.toLowerCase().includes(searchLower) ||
          guest.lastName.toLowerCase().includes(searchLower)
        );

      // Filter by status - group matches if ANY guest matches
      const matchesStatus = statusFilter === 'all' || 
        groupGuests.some(g => g.rsvpStatus === statusFilter);

      // Filter by age - group matches if ANY guest matches
      const matchesAge = ageFilter === 'all' || 
        groupGuests.some(g => g.ageCategory === ageFilter);

      return matchesSearch && matchesStatus && matchesAge;
    });
  }, [groups, guests, searchTerm, statusFilter, ageFilter]);

  // Filter guests for the "guests" view mode
  const filteredGuests = useMemo(() => {
    if (!guests) return [];
    if (!searchTerm && statusFilter === 'all' && ageFilter === 'all') return guests;

    const searchLower = searchTerm.toLowerCase();

    return guests.filter((guest) => {
      const group = groups?.find(g => g._id === guest.groupId);

      // Search by guest name or group name
      const matchesSearch = searchTerm === '' ||
        guest.firstName.toLowerCase().includes(searchLower) ||
        guest.lastName.toLowerCase().includes(searchLower) ||
        group?.name.toLowerCase().includes(searchLower) ||
        group?.rsvpCode.toLowerCase().includes(searchLower);

      const matchesStatus = statusFilter === 'all' || guest.rsvpStatus === statusFilter;
      const matchesAge = ageFilter === 'all' || guest.ageCategory === ageFilter;

      return matchesSearch && matchesStatus && matchesAge;
    });
  }, [guests, groups, searchTerm, statusFilter, ageFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    if (!guests) {
      return { 
        total: 0, 
        confirmed: 0, 
        pending: 0, 
        declined: 0, 
        adults: 0, 
        children: 0,
        totalGroups: 0 
      };
    }

    return {
      total: guests.length,
      confirmed: guests.filter((g) => g.rsvpStatus === 'confirmed').length,
      pending: guests.filter((g) => g.rsvpStatus === 'pending').length,
      declined: guests.filter((g) => g.rsvpStatus === 'declined').length,
      adults: guests.filter((g) => g.ageCategory === 'adult').length,
      children: guests.filter((g) => g.ageCategory === 'child').length,
      totalGroups: groups?.length || 0,
    };
  }, [guests, groups]);

  // Check if any filters are active
  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all' || ageFilter !== 'all';

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setStatusFilter('all');
    setAgeFilter('all');
  }, []);

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    ageFilter,
    setAgeFilter,
    filteredGroups,
    filteredGuests,
    stats,
    hasActiveFilters,
    clearFilters,
  };
}
