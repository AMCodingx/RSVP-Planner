import { useState, useCallback } from 'react';
import { Search, Users, UserCheck, UserX, Clock, Plus, FileSpreadsheet, Upload, Download, Trash2 } from 'lucide-react';
import { useGuests } from '../hooks/useGuests';
import { useGuestFilters } from '../hooks/useGuestFilters';
import { useAuth } from '../../auth';
import { GuestStatusBadge } from './GuestStatusBadge';
import { GuestEmptyState } from './GuestEmptyState';
import { GuestStatsCard } from './GuestStatsCard';
import { AddGuestModal } from './AddGuestModal';
import type { Guest, AgeCategory } from '../types';



/**
 * GuestOverviewTable - Main guest management component
 *
 * Features:
 * - Search and filter guests
 * - Add guests via modal (no page reload)
 * - Export/Import functionality
 * - Statistics display
 */
export function GuestOverviewTable() {
  useAuth(); // Ensure auth is initialized
  const { guests, isLoading, createGuest, deleteGuest } = useGuests();
  const { searchTerm, setSearchTerm, statusFilter, setStatusFilter, filteredGuests, stats } =
    useGuestFilters(guests);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddGuest = useCallback(
    async (guestData: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      ageCategory: AgeCategory;
      specialNotes: string;
    }) => {
      await createGuest(guestData);
    },
    [createGuest]
  );

  const handleDeleteGuest = useCallback(
    async (guest: Guest) => {
      if (!confirm(`Are you sure you want to delete ${guest.firstName} ${guest.lastName}?`)) return;
      await deleteGuest(guest._id);
    },
    [deleteGuest]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <Toolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        guests={guests}
        onAddClick={() => setIsAddModalOpen(true)}
      />

      <StatsRow stats={stats} />

      <GuestTable guests={filteredGuests} onDelete={handleDeleteGuest} />

      {filteredGuests.length === 0 && guests && guests.length > 0 && (
        <div className="text-center py-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No guests match your search criteria
          </p>
        </div>
      )}

      {guests?.length === 0 && <GuestEmptyState onAddClick={() => setIsAddModalOpen(true)} />}

      <AddGuestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddGuest}
      />
    </div>
  );
}

function Toolbar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  guests,
  onAddClick,
}: {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: 'all' | 'pending' | 'confirmed' | 'declined') => void;
  guests: Guest[] | undefined;
  onAddClick: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search guests..."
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

      <ActionButtons guests={guests} onAddClick={onAddClick} />
    </div>
  );
}

function ActionButtons({
  guests,
  onAddClick,
}: {
  guests: Guest[] | undefined;
  onAddClick: () => void;
}) {
  const handleExport = () => {
    if (!guests) return;
    // TODO: Implement export using shared utility
    console.log('Export guests:', guests);
  };

  const handleDownloadTemplate = () => {
    // TODO: Implement template download
    console.log('Download template');
  };

  const handleImport = () => {
    // TODO: Implement import
    console.log('Import guests');
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleDownloadTemplate}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-all text-gray-700 dark:text-gray-300"
      >
        <Download className="h-4 w-4" />
        <span className="font-medium text-sm hidden sm:inline">Template</span>
      </button>

      <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-all text-gray-700 dark:text-gray-300 cursor-pointer">
        <Upload className="h-4 w-4" />
        <span className="font-medium text-sm hidden sm:inline">Import</span>
        <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
      </label>

      <button
        onClick={handleExport}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-all text-gray-700 dark:text-gray-300"
      >
        <FileSpreadsheet className="h-4 w-4" />
        <span className="font-medium text-sm hidden sm:inline">Export</span>
      </button>

      <button
        onClick={onAddClick}
        className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
      >
        <Plus className="h-4 w-4" />
        Add Guest
      </button>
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

function GuestTable({
  guests,
  onDelete,
}: {
  guests: Guest[];
  onDelete: (guest: Guest) => void;
}) {
  if (guests.length === 0) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/80 dark:bg-gray-900/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Contact
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Age
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {guests.map((guest) => (
              <GuestRow key={guest._id} guest={guest} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GuestRow({
  guest,
  onDelete,
}: {
  guest: Guest;
  onDelete: (guest: Guest) => void;
}) {
  return (
    <tr className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-semibold text-gray-900 dark:text-white">
          {guest.firstName} {guest.lastName}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-xs text-gray-900 dark:text-white">{guest.email}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">{guest.phone}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <GuestStatusBadge status={guest.rsvpStatus} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 capitalize">
          {guest.ageCategory}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onDelete(guest)}
            className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
            aria-label={`Delete ${guest.firstName} ${guest.lastName}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
