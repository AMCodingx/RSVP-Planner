import { useState, useCallback } from 'react';
import { 
  Search, Users, UserCheck, UserX, Clock, Plus, FileSpreadsheet, Trash2, 
  QrCode, Copy, Check, Edit3, Download, Upload, X, ChevronDown, ChevronUp, 
  Baby, ChevronLeft, ChevronRight, Filter, Sparkles, Heart
} from 'lucide-react';
import { useGuests } from '../hooks/useGuests';
import { useGroups } from '../../groups';
import { useAddresses } from '../../addresses';
import { useCurrentCouple } from '../../auth';
import { useGuestFilters } from '../hooks/useGuestFilters';
import { GuestEmptyState } from './GuestEmptyState';
import { AddGroupWizard } from './AddGroupWizard';
import { EditGroupModal } from './EditGroupModal';
import { cn } from '../../../shared/lib/utils';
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
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
          <div className="absolute inset-0 rounded-full border-t-2 border-rose-400 animate-spin" />
        </div>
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
        <div className="text-center py-12 soft-card">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-amber-50">
            <Filter className="h-8 w-8 text-amber-400" />
          </div>
          <p className="text-stone-500 font-medium">
            No {viewMode} match your filters
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-3 text-rose-500 hover:text-rose-600 text-sm font-medium transition-colors"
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
    { title: 'Total Guests', value: stats.total, icon: Users, color: 'from-rose-100 to-pink-50', iconColor: 'text-rose-500' },
    { title: 'Confirmed', value: stats.confirmed, icon: UserCheck, color: 'from-emerald-100 to-green-50', iconColor: 'text-emerald-500' },
    { title: 'Pending', value: stats.pending, icon: Clock, color: 'from-amber-100 to-yellow-50', iconColor: 'text-amber-500' },
    { title: 'Declined', value: stats.declined, icon: UserX, color: 'from-stone-200 to-stone-100', iconColor: 'text-stone-500' },
    { title: 'Adults', value: stats.adults, icon: Users, color: 'from-violet-100 to-purple-50', iconColor: 'text-violet-500' },
    { title: 'Children', value: stats.children, icon: Baby, color: 'from-sky-100 to-blue-50', iconColor: 'text-sky-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <div key={card.title} className="soft-card p-4 transition-all duration-300 hover:scale-[1.02]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">{card.title}</p>
              <p className="text-2xl font-bold text-stone-700 mt-1">{card.value}</p>
            </div>
            <div className={cn("p-2 rounded-xl bg-gradient-to-br", card.color)}>
              <card.icon className={cn("h-4 w-4", card.iconColor)} />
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
    <div className="romantic-card p-5 space-y-4">
      {/* Top Row - Search and Add */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search groups or guests..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="input-romantic pl-11"
          />
        </div>
        
        <button
          onClick={onAddClick}
          className="btn-romantic btn-primary-romantic whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Add Group
        </button>
      </div>

      {/* Bottom Row - Filters and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-stone-200/50">
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-stone-100/80">
            <button
              onClick={() => onViewModeChange('groups')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                viewMode === 'groups'
                  ? 'bg-white text-stone-700 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              )}
            >
              Groups
            </button>
            <button
              onClick={() => onViewModeChange('guests')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                viewMode === 'guests'
                  ? 'bg-white text-stone-700 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              )}
            >
              Guests
            </button>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as 'all' | 'pending' | 'confirmed' | 'declined')}
            className="input-romantic py-1.5 text-xs w-auto min-w-[120px]"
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
            className="input-romantic py-1.5 text-xs w-auto min-w-[100px]"
          >
            <option value="all">All Ages</option>
            <option value="adult">Adults</option>
            <option value="child">Children</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="flex items-center gap-1 px-2 py-1.5 text-xs text-stone-500 hover:text-rose-500 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-400">
            {resultCount} {viewMode}
          </span>
          
          <div className="h-4 w-px bg-stone-200" />
          
          {/* Import/Export */}
          <button
            onClick={onImport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-rose-500 rounded-lg transition-colors"
            title="Import from CSV"
          >
            <Upload className="h-3.5 w-3.5" />
            Import
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              onBlur={() => setTimeout(() => setShowExportMenu(false), 200)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-rose-500 rounded-lg transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            
            {showExportMenu && (
              <div className="absolute right-0 mt-1 w-44 py-1 rounded-xl z-10"
                style={{
                  background: 'linear-gradient(145deg, rgb(255 253 250) 0%, rgb(252 248 243) 100%)',
                  border: '1px solid rgb(230 220 210)',
                  boxShadow: '0 10px 40px rgb(180 160 140 / 0.2)'
                }}>
                <button
                  onClick={() => { onExport('csv'); setShowExportMenu(false); }}
                  className="w-full px-4 py-2 text-left text-xs text-stone-700 hover:bg-rose-50/50 transition-colors"
                >
                  <FileSpreadsheet className="inline h-3.5 w-3.5 mr-2" />
                  CSV (Full Data)
                </button>
                <button
                  onClick={() => { onExport('postnl'); setShowExportMenu(false); }}
                  className="w-full px-4 py-2 text-left text-xs text-stone-700 hover:bg-rose-50/50 transition-colors"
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
    <div className="romantic-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="text-sm text-stone-500">
        Showing <span className="font-medium text-stone-700">{startItem}</span> to{' '}
        <span className="font-medium text-stone-700">{endItem}</span> of{' '}
        <span className="font-medium text-stone-700">{totalItems}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-stone-600 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                className={cn(
                  "w-8 h-8 text-sm font-medium rounded-lg transition-all",
                  currentPage === pageNum
                    ? 'bg-rose-400 text-white shadow-md shadow-rose-200'
                    : 'text-stone-600 hover:bg-stone-100'
                )}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-stone-600 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all group"
      style={{
        background: 'rgb(248 242 236)',
        border: '1px solid rgb(235 225 215)'
      }}
      title={copied ? 'Copied!' : 'Click to copy RSVP code'}
    >
      <QrCode className="h-3.5 w-3.5 text-stone-400" />
      <span className="text-xs font-mono font-medium text-stone-700">
        {code}
      </span>
      {copied ? (
        <Check className="h-3 w-3 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3 text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity" />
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
    <div className="romantic-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-200/50">
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider w-8" />
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Group
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                RSVP Code
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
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
                    className="transition-colors hover:bg-stone-50/50"
                  >
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => onToggleExpand(group._id)}
                        className="p-1 text-stone-400 hover:text-stone-600 rounded transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-stone-700">
                          {group.name}
                        </span>
                        {hasEmail && (
                          <span className="text-xs text-emerald-500" title="Has email contact">
                            ✉
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-400 mt-0.5">
                        {groupGuests.length} {groupGuests.length === 1 ? 'person' : 'people'}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <RsvpCodeCell code={group.rsvpCode} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {confirmedCount > 0 && (
                          <span className="badge-romantic badge-romantic-success">
                            <UserCheck className="h-3 w-3" />
                            {confirmedCount}
                          </span>
                        )}
                        {pendingCount > 0 && (
                          <span className="badge-romantic badge-romantic-warning">
                            <Clock className="h-3 w-3" />
                            {pendingCount}
                          </span>
                        )}
                        {declinedCount > 0 && (
                          <span className="badge-romantic badge-romantic-error">
                            <UserX className="h-3 w-3" />
                            {declinedCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEditGroup(group)}
                          className="p-2 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                          title="Edit group"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDeleteGroup(group._id, group.name)}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete group"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Guest Details */}
                  {isExpanded && (
                    <tr className="bg-stone-50/30">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="space-y-2">
                          {groupGuests.map((guest) => (
                            <div 
                              key={guest._id} 
                              className="flex items-center justify-between py-2 px-3 rounded-xl"
                              style={{
                                background: 'linear-gradient(145deg, rgb(255 253 250) 0%, rgb(252 248 243) 100%)',
                                border: '1px solid rgb(235 225 215)'
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <Heart className="h-3 w-3 text-rose-300" />
                                <span className="text-sm text-stone-700">
                                  {guest.firstName} {guest.lastName}
                                </span>
                                <span className={cn(
                                  "text-xs px-2 py-0.5 rounded-full",
                                  guest.ageCategory === 'child' 
                                    ? 'bg-amber-100 text-amber-700' 
                                    : 'bg-stone-200 text-stone-600'
                                )}>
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
    <div className="romantic-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-200/50">
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Guest
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Group
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Age
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {guests.map((guest) => (
              <tr key={guest._id} className="hover:bg-stone-50/50 transition-colors">
                <td className="px-4 py-3.5">
                  <span className="text-sm font-medium text-stone-700">
                    {guest.firstName} {guest.lastName}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-sm text-stone-500">
                  {getGroupName(guest.groupId)}
                </td>
                <td className="px-4 py-3.5">
                  <span className={cn(
                    "text-xs px-2.5 py-1 rounded-full",
                    guest.ageCategory === 'child' 
                      ? 'bg-amber-100 text-amber-700' 
                      : 'bg-stone-200 text-stone-600'
                  )}>
                    {guest.ageCategory === 'child' ? 'Child' : 'Adult'}
                  </span>
                </td>
                <td className="px-4 py-3.5">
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
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    declined: 'bg-rose-100 text-rose-700',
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
    <span className={cn(
      "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full",
      styles[status]
    )}>
      {icons[status]}
      {labels[status]}
    </span>
  );
}
