import { useState, useCallback } from 'react';
import { Search, Users, UserCheck, UserX, Clock, Plus, FileSpreadsheet, Trash2, QrCode, Copy, Check, Edit3, Download, Upload, X, ChevronDown, ChevronUp, Baby, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGuests } from '../hooks/useGuests';
import { useGroups } from '../../groups';
import { useAddresses } from '../../addresses';
import { useCurrentCouple } from '../../auth';
import { useGuestFilters } from '../hooks/useGuestFilters';
import { GuestEmptyState } from './GuestEmptyState';
import { AddGroupWizard } from './AddGroupWizard';
import { EditGroupModal } from './EditGroupModal';
import type { Guest, AgeCategory } from '../types';
import type { Id } from '../../../../convex/_generated/dataModel';

type ExportFormat = 'csv' | 'postnl';
type ViewMode = 'groups' | 'guests';

const ITEMS_PER_PAGE = 10;

export function GuestOverviewTable() {
  const { guests, isLoading: guestsLoading } = useGuests();
  const { groups, createGroupWithGuests, deleteGroup, updateGroupWithGuests } = useGroups();
  const { createAddress, updateAddress } = useAddresses();
  const { couple } = useCurrentCouple();
  
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<{
    group: { _id: Id<'groups'>; name: string; addressId?: Id<'addresses'>; invitedByUserId?: string };
    guests: Guest[];
  } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('groups');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  
  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    ageFilter,
    setAgeFilter,
    filteredGroups,
    filteredGuests,
    stats,
    clearFilters,
    hasActiveFilters,
  } = useGuestFilters(groups, guests);

  // Pagination logic
  const totalItems = viewMode === 'groups' ? filteredGroups.length : filteredGuests.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  
  // Reset to page 1 when filters change
  const handleFilterChange = useCallback((setter: (val: any) => void) => (value: any) => {
    setter(value);
    setCurrentPage(1);
  }, []);

  const paginatedGroups = filteredGroups.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const paginatedGuests = filteredGuests.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const toggleGroupExpanded = useCallback((groupId: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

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
    async (groupId: Id<'groups'>, groupName: string) => {
      if (!confirm(`Delete "${groupName}"?\n\nAll guests in this group will be removed.`)) {
        return;
      }
      await deleteGroup(groupId);
    },
    [deleteGroup]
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

  const handleExport = useCallback((format: ExportFormat) => {
    if (!groups || !guests) return;
    
    if (format === 'csv') {
      const csvContent = [
        ['Group', 'First Name', 'Last Name', 'Age', 'Status', 'RSVP Code', 'Email', 'Phone'].join(','),
        ...guests.map(guest => {
          const group = groups.find(g => g._id === guest.groupId);
          return [
            group?.name || '',
            guest.firstName,
            guest.lastName,
            guest.ageCategory,
            guest.rsvpStatus,
            group?.rsvpCode || '',
            guest.email || '',
            guest.phone || '',
          ].join(',');
        }),
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `wedding-guests-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } else {
      const csvContent = [
        ['Name', 'Street', 'House Number', 'Postal Code', 'City', 'Country', 'RSVP Code', 'Guest Count'].join(';'),
        ...groups.map(group => [
          group.name,
          '',
          '',
          '',
          '',
          '',
          group.rsvpCode,
          guests?.filter(g => g.groupId === group._id).length.toString() || '0',
        ].join(';')),
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `postnl-mailing-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    }
  }, [groups, guests]);

  const handleImport = useCallback(() => {
    alert('Import feature coming soon! CSV format: Group, First Name, Last Name, Age (adult/child)');
  }, []);

  if (guestsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  const partnerNames = {
    partner1: couple ? `${couple.partner1FirstName} ${couple.partner1LastName}`.trim() : undefined,
    partner2: couple ? `${couple.partner2FirstName} ${couple.partner2LastName}`.trim() : undefined,
  };

  const hasNoResults = totalItems === 0;
  const hasData = (groups?.length || 0) > 0;

  return (
    <div className="w-full space-y-6">
      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Toolbar */}
      <Toolbar
        searchTerm={searchTerm}
        onSearchChange={handleFilterChange(setSearchTerm)}
        statusFilter={statusFilter}
        onStatusFilterChange={handleFilterChange(setStatusFilter)}
        ageFilter={ageFilter}
        onAgeFilterChange={handleFilterChange(setAgeFilter)}
        viewMode={viewMode}
        onViewModeChange={(mode) => {
          setViewMode(mode);
          setCurrentPage(1);
        }}
        onAddClick={() => setIsWizardOpen(true)}
        onExport={handleExport}
        onImport={handleImport}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={totalItems}
      />

      {/* Content */}
      {viewMode === 'groups' ? (
        <GroupsTable
          groups={paginatedGroups}
          guests={guests || []}
          expandedGroups={expandedGroups}
          onToggleExpand={toggleGroupExpanded}
          onDeleteGroup={handleDeleteGroup}
          onEditGroup={handleEditGroup}
        />
      ) : (
        <GuestsTable guests={paginatedGuests} groups={groups || []} />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Empty States */}
      {hasNoResults && hasData && (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
          <p className="text-gray-500 dark:text-gray-400">
            No {viewMode} match your filters
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-2 text-rose-500 hover:text-rose-600 text-sm font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!hasData && <GuestEmptyState onAddClick={() => setIsWizardOpen(true)} />}

      {/* Modals */}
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

// Stats Cards Component
function StatsCards({ stats }: { stats: { 
  total: number; 
  confirmed: number; 
  pending: number; 
  declined: number; 
  adults: number; 
  children: number;
  totalGroups: number;
} }) {
  const cards = [
    { title: 'Total Guests', value: stats.total, icon: Users, color: 'bg-blue-500', subtext: `${stats.totalGroups} groups` },
    { title: 'Confirmed', value: stats.confirmed, icon: UserCheck, color: 'bg-green-500', subtext: stats.total > 0 ? `${Math.round((stats.confirmed / stats.total) * 100)}%` : '0%' },
    { title: 'Pending', value: stats.pending, icon: Clock, color: 'bg-amber-500', subtext: 'Awaiting' },
    { title: 'Declined', value: stats.declined, icon: UserX, color: 'bg-red-500', subtext: 'Not coming' },
    { title: 'Adults', value: stats.adults, icon: Users, color: 'bg-purple-500', subtext: '18+' },
    { title: 'Children', value: stats.children, icon: Baby, color: 'bg-pink-500', subtext: 'Under 18' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card) => (
        <div key={card.title} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{card.subtext}</p>
            </div>
            <div className={`${card.color} p-2 rounded-lg`}>
              <card.icon className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Toolbar Component
function Toolbar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  ageFilter,
  onAgeFilterChange,
  viewMode,
  onViewModeChange,
  onAddClick,
  onExport,
  onImport,
  onClearFilters,
  hasActiveFilters,
  resultCount,
}: {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: 'all' | 'pending' | 'confirmed' | 'declined') => void;
  ageFilter: string;
  onAgeFilterChange: (value: 'all' | 'adult' | 'child') => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onAddClick: () => void;
  onExport: (format: ExportFormat) => void;
  onImport: () => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  resultCount: number;
}) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-4">
      {/* Top Row - Search and Add */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search groups or guests..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        
        <button
          onClick={onAddClick}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Add Group
        </button>
      </div>

      {/* Bottom Row - Filters and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('groups')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                viewMode === 'groups'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
              }`}
            >
              Groups
            </button>
            <button
              onClick={() => onViewModeChange('guests')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                viewMode === 'guests'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
              }`}
            >
              Guests
            </button>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as 'all' | 'pending' | 'confirmed' | 'declined')}
            className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="confirmed">✓ Confirmed</option>
            <option value="declined">✗ Declined</option>
          </select>

          {/* Age Filter */}
          <select
            value={ageFilter}
            onChange={(e) => onAgeFilterChange(e.target.value as 'all' | 'adult' | 'child')}
            className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Ages</option>
            <option value="adult">Adults</option>
            <option value="child">Children</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="flex items-center gap-1 px-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {resultCount} {viewMode}
          </span>
          
          <div className="h-4 w-px bg-gray-200 dark:bg-gray-600" />
          
          {/* Import/Export */}
          <button
            onClick={onImport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Import from CSV"
          >
            <Upload className="h-3.5 w-3.5" />
            Import
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              onBlur={() => setTimeout(() => setShowExportMenu(false), 200)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            
            {showExportMenu && (
              <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                <button
                  onClick={() => { onExport('csv'); setShowExportMenu(false); }}
                  className="w-full px-4 py-2 text-left text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FileSpreadsheet className="inline h-3.5 w-3.5 mr-2" />
                  CSV (Full Data)
                </button>
                <button
                  onClick={() => { onExport('postnl'); setShowExportMenu(false); }}
                  className="w-full px-4 py-2 text-left text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FileSpreadsheet className="inline h-3.5 w-3.5 mr-2" />
                  PostNL Format
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Pagination Component
function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}) {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Showing <span className="font-medium text-gray-900 dark:text-white">{startItem}</span> to{' '}
        <span className="font-medium text-gray-900 dark:text-white">{endItem}</span> of{' '}
        <span className="font-medium text-gray-900 dark:text-white">{totalItems}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                  currentPage === pageNum
                    ? 'bg-rose-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// RSVP Code Component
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
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors group"
      title={copied ? 'Copied!' : 'Click to copy RSVP code'}
    >
      <QrCode className="h-3.5 w-3.5 text-gray-500" />
      <span className="text-xs font-mono font-medium text-gray-900 dark:text-white">
        {code}
      </span>
      {copied ? (
        <Check className="h-3 w-3 text-green-500" />
      ) : (
        <Copy className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100" />
      )}
    </button>
  );
}

// Groups Table Component
function GroupsTable({
  groups,
  guests,
  expandedGroups,
  onToggleExpand,
  onDeleteGroup,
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
  expandedGroups: Set<string>;
  onToggleExpand: (groupId: string) => void;
  onDeleteGroup: (id: Id<'groups'>, name: string) => void;
  onEditGroup: (group: { _id: Id<'groups'>; name: string; addressId?: Id<'addresses'>; invitedByUserId?: string }) => void;
}) {
  if (groups.length === 0) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 w-8" />
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Group
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                RSVP Code
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300">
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
              const isExpanded = expandedGroups.has(group._id);
              const hasEmail = groupGuests.some(g => g.email);

              return (
                <>
                  <tr 
                    key={group._id} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onToggleExpand(group._id)}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {group.name}
                        </span>
                        {hasEmail && (
                          <span className="text-xs text-blue-500" title="Has email contact">
                            ✉
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {groupGuests.length} {groupGuests.length === 1 ? 'person' : 'people'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RsvpCodeCell code={group.rsvpCode} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {confirmedCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full">
                            <UserCheck className="h-3 w-3" />
                            {confirmedCount}
                          </span>
                        )}
                        {pendingCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs rounded-full">
                            <Clock className="h-3 w-3" />
                            {pendingCount}
                          </span>
                        )}
                        {declinedCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full">
                            <UserX className="h-3 w-3" />
                            {declinedCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEditGroup(group)}
                          className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                          title="Edit group"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDeleteGroup(group._id, group.name)}
                          className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                          title="Delete group"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Guest Details */}
                  {isExpanded && (
                    <tr className="bg-gray-50/50 dark:bg-gray-900/30">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="space-y-2">
                          {groupGuests.map((guest) => (
                            <div 
                              key={guest._id} 
                              className="flex items-center justify-between py-2 px-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-sm text-gray-900 dark:text-white">
                                  {guest.firstName} {guest.lastName}
                                </span>
                                <span className={`text-xs px-1.5 py-0.5 rounded ${
                                  guest.ageCategory === 'child' 
                                    ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' 
                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                                }`}>
                                  {guest.ageCategory === 'child' ? 'Child' : 'Adult'}
                                </span>
                              </div>
                              <StatusBadge status={guest.rsvpStatus} />
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Guests Table Component (for guest view mode)
function GuestsTable({ guests, groups }: { guests: Guest[]; groups: Array<{ _id: Id<'groups'>; name: string; rsvpCode: string }> }) {
  if (guests.length === 0) return null;

  const getGroupName = (groupId?: Id<'groups'>) => {
    const group = groups.find(g => g._id === groupId);
    return group?.name || 'Unknown Group';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Guest
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Group
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Age
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {guests.map((guest) => (
              <tr key={guest._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {guest.firstName} {guest.lastName}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  {getGroupName(guest.groupId)}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    guest.ageCategory === 'child' 
                      ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' 
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                  }`}>
                    {guest.ageCategory === 'child' ? 'Child' : 'Adult'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={guest.rsvpStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }: { status: 'pending' | 'confirmed' | 'declined' }) {
  const styles = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    declined: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  const icons = {
    pending: <Clock className="h-3 w-3" />,
    confirmed: <UserCheck className="h-3 w-3" />,
    declined: <UserX className="h-3 w-3" />,
  };

  const labels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    declined: 'Declined',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>
      {icons[status]}
      {labels[status]}
    </span>
  );
}
