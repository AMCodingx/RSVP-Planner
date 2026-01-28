import { useState, useCallback } from 'react';
import { Search, Users, UserCheck, UserX, Clock, Plus, FileSpreadsheet, Trash2, QrCode, Mail, Copy, Check, Pencil, Edit3 } from 'lucide-react';
import { useGuests } from '../hooks/useGuests';
import { useGroups } from '../../groups';
import { useAddresses } from '../../addresses';
import { useCurrentCouple } from '../../auth';
import { useGuestFilters } from '../hooks/useGuestFilters';
// GuestStatusBadge imported but not currently used
import { GuestEmptyState } from './GuestEmptyState';
import { GuestStatsCard } from './GuestStatsCard';
import { AddGroupWizard } from './AddGroupWizard';
import { EditGroupModal } from './EditGroupModal';
import type { Guest, AgeCategory } from '../types';
import type { Id } from '../../../../convex/_generated/dataModel';

export function GuestOverviewTable() {
  const { guests, isLoading } = useGuests();
  const { groups, createGroupWithGuests, deleteGroup, updateGroup, updateGroupWithGuests } = useGroups();
  const { createAddress, updateAddress } = useAddresses();
  const { couple } = useCurrentCouple();
  const { searchTerm, setSearchTerm, statusFilter, setStatusFilter, filteredGuests, stats } =
    useGuestFilters(guests);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<{
    group: { _id: Id<'groups'>; name: string; addressId?: Id<'addresses'>; invitedByUserId?: string };
    guests: Guest[];
  } | null>(null);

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

  const handleUpdateGroupName = useCallback(
    async (groupId: Id<'groups'>, newName: string) => {
      if (!newName.trim()) return;
      await updateGroup({ id: groupId, name: newName.trim() });
    },
    [updateGroup]
  );

  const handleEditGroup = useCallback((group: { _id: Id<'groups'>; name: string; addressId?: Id<'addresses'>; invitedByUserId?: string }) => {
    const groupGuests = guests?.filter(g => g.groupId === group._id) || [];
    setEditingGroup({
      group,
      guests: groupGuests,
    });
  }, [guests]);

  const handleUpdateGroup = useCallback(
    async (data: {
      groupId: Id<'groups'>;
      groupName: string;
      addressId?: Id<'addresses'>;
      invitedByUserId?: string;
      guests: Array<{
        id?: Id<'guests'>;
        firstName: string;
        lastName: string;
        email?: string;
        phone?: string;
        ageCategory: AgeCategory;
        isPrimaryContact?: boolean;
      }>;
    }) => {
      await updateGroupWithGuests(data);
    },
    [updateGroupWithGuests]
  );

  const handleUpdateGroupAddress = useCallback(
    async (id: Id<'addresses'>, address: { streetAddress?: string; houseNumber?: string; postalCode?: string; city?: string; country?: string }) => {
      await updateAddress({ id, ...address });
    },
    [updateAddress]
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

      <GroupTable 
        groups={(groups || []).map(g => ({ 
          _id: g._id, 
          name: g.name, 
          rsvpCode: g.rsvpCode,
          addressId: g.addressId,
          invitedByUserId: g.invitedByUserId,
        }))} 
        guests={guests || []} 
        onDeleteGroup={handleDeleteGroup} 
        onUpdateGroupName={handleUpdateGroupName}
        onEditGroup={handleEditGroup}
      />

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

      <EditGroupModal
        isOpen={!!editingGroup}
        onClose={() => setEditingGroup(null)}
        group={editingGroup?.group || null}
        groupGuests={editingGroup?.guests || []}
        onUpdateGroup={handleUpdateGroup}
        onCreateAddress={handleCreateAddress}
        onUpdateAddress={handleUpdateGroupAddress}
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

function RsvpCodeCell({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg group">
      <QrCode className="h-4 w-4 text-gray-500" />
      <span className="text-sm font-mono font-medium text-gray-900 dark:text-white">
        {code}
      </span>
      <button
        onClick={handleCopy}
        className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
        title={copied ? 'Copied!' : 'Copy code'}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-green-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}

function EditableGroupName({
  groupId,
  name,
  onSave,
}: {
  groupId: Id<'groups'>;
  name: string;
  onSave: (id: Id<'groups'>, newName: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(name);

  const handleSave = () => {
    if (editValue.trim() && editValue.trim() !== name) {
      onSave(groupId, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(name);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          autoFocus
          className="px-2 py-1 text-sm border border-rose-300 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
        <button
          onClick={handleSave}
          className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 group">
      <span className="text-sm font-semibold text-gray-900 dark:text-white">
        {name}
      </span>
      <button
        onClick={() => setIsEditing(true)}
        className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded opacity-0 group-hover:opacity-100 transition-all"
        title="Edit group name"
      >
        <Pencil className="h-3 w-3" />
      </button>
    </div>
  );
}

function GroupTable({
  groups,
  guests,
  onDeleteGroup,
  onUpdateGroupName,
  onEditGroup,
}: {
  groups: Array<{
    _id: Id<'groups'>;
    name: string;
    rsvpCode: string;
    addressId?: Id<'addresses'>;
    invitedByUserId?: string;
  }>;
  guests: Guest[];
  onDeleteGroup: (id: Id<'groups'>) => void;
  onUpdateGroupName: (id: Id<'groups'>, newName: string) => void;
  onEditGroup: (group: { _id: Id<'groups'>; name: string; addressId?: Id<'addresses'>; invitedByUserId?: string }) => void;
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
                    <EditableGroupName
                      groupId={group._id}
                      name={group.name}
                      onSave={onUpdateGroupName}
                    />
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {groupGuests.length} {groupGuests.length === 1 ? 'person' : 'people'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <RsvpCodeCell code={group.rsvpCode} />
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
                        onClick={() => onEditGroup(group)}
                        className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                        title="Edit group"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDeleteGroup(group._id)}
                        className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                        title="Delete group"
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
