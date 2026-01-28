import { useState, useCallback } from 'react';
import { Search, Users, UserCheck, UserX, Clock, Plus, FileSpreadsheet, Trash2, QrCode, Mail } from 'lucide-react';
import { useGuests } from '../hooks/useGuests';
import { useGroups } from '../../groups';
import { useAddresses } from '../../addresses';
import { useCurrentCouple } from '../../auth';
import { useGuestFilters } from '../hooks/useGuestFilters';
// GuestStatusBadge imported but not currently used
import { GuestEmptyState } from './GuestEmptyState';
import { GuestStatsCard } from './GuestStatsCard';
import { AddGroupWizard } from './AddGroupWizard';
import type { Guest, AgeCategory } from '../types';
import type { Id } from '../../../../convex/_generated/dataModel';

export function GuestOverviewTable() {
  const { guests, isLoading } = useGuests();
  const { groups, createGroupWithGuests, deleteGroup } = useGroups();
  const { createAddress } = useAddresses();
  const { couple } = useCurrentCouple();
  const { searchTerm, setSearchTerm, statusFilter, setStatusFilter, filteredGuests, stats } =
    useGuestFilters(guests);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const handleCreateGroup = useCallback(
    async (data: {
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
    }) => {
      return createGroupWithGuests({
        groupName: data.groupName,
        addressId: data.addressId,
        invitedByUserId: data.invitedByUserId,
        guests: data.guests,
      });
    },
    [createGroupWithGuests]
  );

  const handleCreateAddress = useCallback(
    async (address: {
      streetAddress: string;
      houseNumber?: string;
      postalCode: string;
      city: string;
      country: string;
    }) => {
      return createAddress({
        streetAddress: address.streetAddress,
        houseNumber: address.houseNumber,
        postalCode: address.postalCode,
        city: address.city,
        country: address.country,
      });
    },
    [createAddress]
  );

  const handleDeleteGroup = useCallback(
    async (groupId: Id<'groups'>) => {
      if (!confirm('Are you sure you want to delete this group? All guests in this group will also be deleted.')) {
        return;
      }
      await deleteGroup(groupId);
    },
    [deleteGroup]
  );

  const handleExportPostNl = useCallback(() => {
    if (!groups) return;
    
    const csvContent = [
      ['Name', 'Street', 'House Number', 'Postal Code', 'City', 'Country', 'RSVP Code', 'Guest Count'].join(';'),
      ...groups.map(group => [
        group.name,
        '', // Street - would need to fetch address
        '', // House Number
        '', // Postal Code
        '', // City
        '', // Country
        group.rsvpCode,
        guests?.filter(g => g.groupId === group._id).length.toString() || '0',
      ].join(';')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'invitation-groups-postnl.csv';
    link.click();
  }, [groups, guests]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  const partnerNames = {
    partner1: couple ? `${couple.partner1FirstName} ${couple.partner1LastName}`.trim() : undefined,
    partner2: couple ? `${couple.partner2FirstName} ${couple.partner2LastName}`.trim() : undefined,
  };

  return (
    <div className="w-full space-y-6">
      <Toolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onAddClick={() => setIsWizardOpen(true)}
        onExport={handleExportPostNl}
      />

      <StatsRow stats={stats} />

      <GroupTable groups={groups || []} guests={guests || []} onDeleteGroup={handleDeleteGroup} />

      {filteredGuests.length === 0 && guests && guests.length > 0 && (
        <div className="text-center py-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No guests match your search criteria
          </p>
        </div>
      )}

      {guests?.length === 0 && <GuestEmptyState onAddClick={() => setIsWizardOpen(true)} />}

      <AddGroupWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onSubmit={handleCreateGroup}
        onCreateAddress={handleCreateAddress}
        partnerNames={partnerNames}
      />
    </div>
  );
}

function Toolbar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onAddClick,
  onExport,
}: {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: 'all' | 'pending' | 'confirmed' | 'declined') => void;
  onAddClick: () => void;
  onExport: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search groups or guests..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as 'all' | 'pending' | 'confirmed' | 'declined')}
          className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="declined">Declined</option>
        </select>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-all text-gray-700 dark:text-gray-300"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span className="font-medium text-sm hidden sm:inline">Export PostNL</span>
        </button>

        <button
          onClick={onAddClick}
          className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
        >
          <Plus className="h-4 w-4" />
          Add Group
        </button>
      </div>
    </div>
  );
}

function StatsRow({
  stats,
}: {
  stats: { total: number; confirmed: number; pending: number; declined: number };
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <GuestStatsCard title="Total" value={stats.total} icon={Users} color="blue" />
      <GuestStatsCard title="Confirmed" value={stats.confirmed} icon={UserCheck} color="green" />
      <GuestStatsCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
      <GuestStatsCard title="Declined" value={stats.declined} icon={UserX} color="red" />
    </div>
  );
}

function GroupTable({
  groups,
  guests,
  onDeleteGroup,
}: {
  groups: Array<{
    _id: Id<'groups'>;
    name: string;
    rsvpCode: string;
  }>;
  guests: Guest[];
  onDeleteGroup: (id: Id<'groups'>) => void;
}) {
  if (groups.length === 0) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/80 dark:bg-gray-900/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Group Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                RSVP Code
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Guests
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {groups.map((group) => {
              const groupGuests = guests.filter((g) => g.groupId === group._id);
              const confirmedCount = groupGuests.filter((g) => g.rsvpStatus === 'confirmed').length;
              const declinedCount = groupGuests.filter((g) => g.rsvpStatus === 'declined').length;
              const pendingCount = groupGuests.filter((g) => g.rsvpStatus === 'pending').length;
              const hasNewsletterSignup = groupGuests.some(g => g.email);

              return (
                <tr key={group._id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {group.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {groupGuests.length} {groupGuests.length === 1 ? 'person' : 'people'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <QrCode className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-mono font-medium text-gray-900 dark:text-white">
                        {group.rsvpCode}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {groupGuests.slice(0, 3).map((guest) => (
                        <div key={guest._id} className="text-sm text-gray-700 dark:text-gray-300">
                          {guest.firstName} {guest.lastName}
                        </div>
                      ))}
                      {groupGuests.length > 3 && (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          +{groupGuests.length - 3} more
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm">
                      {confirmedCount > 0 && (
                        <span className="text-green-600 dark:text-green-400">{confirmedCount} ✓</span>
                      )}
                      {declinedCount > 0 && (
                        <span className="text-red-600 dark:text-red-400">{declinedCount} ✗</span>
                      )}
                      {pendingCount > 0 && (
                        <span className="text-amber-600 dark:text-amber-400">{pendingCount} ⏳</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {hasNewsletterSignup && (
                        <span title="Newsletter signup available">
                          <Mail className="h-4 w-4 text-blue-500" />
                        </span>
                      )}
                      <button
                        onClick={() => onDeleteGroup(group._id)}
                        className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
