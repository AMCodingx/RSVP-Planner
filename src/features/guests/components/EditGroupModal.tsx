import { useState, useCallback, useEffect } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { X, UserPlus, Loader2, ChevronRight, ChevronLeft, Trash2, Tag, Home } from 'lucide-react';
import { cn } from '../../../shared/lib/utils';
import type { AgeCategory, Guest } from '../types';
import type { Id } from '../../../../convex/_generated/dataModel';

type EditStep = 'guests' | 'name' | 'address' | 'settings';

interface AddressInput {
  streetAddress: string;
  houseNumber?: string;
  postalCode: string;
  city: string;
  country: string;
}

interface GuestInput {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  ageCategory: AgeCategory;
  isPrimaryContact: boolean;
  _originalId?: Id<'guests'>;
}

interface EditGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: {
    _id: Id<'groups'>;
    name: string;
    addressId?: Id<'addresses'>;
    invitedByUserId?: string;
  } | null;
  groupGuests: Guest[];
  onUpdateAddress: (id: Id<'addresses'>, address: Partial<AddressInput>) => Promise<void>;
  onUpdateGroup: (data: {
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
  }) => Promise<void>;
  onCreateAddress: (address: AddressInput) => Promise<Id<'addresses'>>;
  partnerNames: { partner1?: string; partner2?: string };
}

export function EditGroupModal({
  isOpen,
  onClose,
  group,
  groupGuests,
  onUpdateGroup,
  onCreateAddress,
  onUpdateAddress,
  partnerNames,
}: EditGroupModalProps) {
  const [step, setStep] = useState<EditStep>('guests');
  const [groupName, setGroupName] = useState('');
  const [address, setAddress] = useState<AddressInput>({
    streetAddress: '',
    houseNumber: '',
    postalCode: '',
    city: '',
    country: 'Netherlands',
  });
  const [guests, setGuests] = useState<GuestInput[]>([]);
  const [invitedBy, setInvitedBy] = useState<string>('both');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch address if group has addressId
  const fetchedAddress = useQuery(
    api.addresses.getById, 
    group?.addressId ? { id: group.addressId } : 'skip'
  ) as { 
    streetAddress: string; 
    houseNumber?: string; 
    postalCode: string; 
    city: string; 
    country: string;
    _id: Id<'addresses'>;
  } | null | undefined;

  // Initialize form when group data is loaded
  useEffect(() => {
    if (group && isOpen) {
      setGroupName(group.name || '');
      setInvitedBy(group.invitedByUserId || 'both');
      
      // If group has no addressId, reset to empty
      if (!group.addressId) {
        setAddress({
          streetAddress: '',
          houseNumber: '',
          postalCode: '',
          city: '',
          country: 'Netherlands',
        });
      }
      // If address is loaded (could be null if not found, or the actual address)
      else if (fetchedAddress !== undefined) {
        if (fetchedAddress) {
          setAddress({
            streetAddress: fetchedAddress.streetAddress || '',
            houseNumber: fetchedAddress.houseNumber || '',
            postalCode: fetchedAddress.postalCode || '',
            city: fetchedAddress.city || '',
            country: fetchedAddress.country || 'Netherlands',
          });
        } else {
          // Address not found in DB, reset to empty
          setAddress({
            streetAddress: '',
            houseNumber: '',
            postalCode: '',
            city: '',
            country: 'Netherlands',
          });
        }
      }

      setGuests(
        groupGuests.map((g, index) => ({
          id: `guest-${index}`,
          firstName: g.firstName,
          lastName: g.lastName,
          email: g.email,
          phone: g.phone,
          ageCategory: g.ageCategory,
          isPrimaryContact: g.isPrimaryContact || false,
          _originalId: g._id,
        }))
      );

      setStep('guests');
      setError('');
    }
  }, [group, groupGuests, fetchedAddress, isOpen]);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    onClose();
  }, [isSubmitting, onClose]);

  const addGuest = useCallback(() => {
    const newId = `guest-${guests.length}-${Date.now()}`;
    setGuests((prev) => [
      ...prev,
      { id: newId, firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: false },
    ]);
  }, [guests.length]);

  const removeGuest = useCallback(
    (id: string) => {
      if (guests.length <= 1) return;
      setGuests((prev) => {
        const filtered = prev.filter((g) => g.id !== id);
        if (!filtered.some((g) => g.isPrimaryContact) && filtered.length > 0) {
          filtered[0].isPrimaryContact = true;
        }
        return filtered;
      });
    },
    [guests.length]
  );

  const updateGuest = useCallback((id: string, updates: Partial<GuestInput>) => {
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  }, []);

  const setPrimaryContact = useCallback((id: string) => {
    setGuests((prev) => prev.map((g) => ({ ...g, isPrimaryContact: g.id === id })));
  }, []);

  const validateStep = useCallback((): boolean => {
    setError('');

    switch (step) {
      case 'guests':
        if (guests.length === 0) {
          setError('At least one guest is required');
          return false;
        }
        for (const guest of guests) {
          if (!guest.firstName.trim() || !guest.lastName.trim()) {
            setError('All guests must have a first and last name');
            return false;
          }
        }
        if (!guests.some((g) => g.isPrimaryContact)) {
          setError('Please select a primary contact');
          return false;
        }
        return true;

      case 'name':
        if (!groupName.trim()) {
          setError('Group name is required');
          return false;
        }
        return true;

      case 'address':
        if (address.streetAddress && (!address.postalCode.trim() || !address.city.trim())) {
          setError('Postal code and city are required when street address is provided');
          return false;
        }
        return true;

      default:
        return true;
    }
  }, [step, guests, groupName, address]);

  const handleNext = useCallback(() => {
    if (!validateStep()) return;

    const stepFlow: Record<EditStep, EditStep> = {
      guests: 'name',
      name: 'address',
      address: 'settings',
      settings: 'settings',
    };

    setStep(stepFlow[step]);
  }, [step, validateStep]);

  const handleBack = useCallback(() => {
    const stepFlow: Record<EditStep, EditStep> = {
      guests: 'guests',
      name: 'guests',
      address: 'name',
      settings: 'address',
    };

    setStep(stepFlow[step]);
  }, [step]);

  const handleSubmit = useCallback(async () => {
    if (!validateStep() || !group) return;

    setIsSubmitting(true);
    setError('');

    try {
      let addressId = group.addressId;

      if (address.streetAddress) {
        if (fetchedAddress && group.addressId) {
          // Update existing address
          await onUpdateAddress(group.addressId, address);
        } else {
          // Create new address
          addressId = await onCreateAddress(address);
        }
      }

      await onUpdateGroup({
        groupId: group._id,
        groupName: groupName.trim(),
        addressId,
        invitedByUserId: invitedBy === 'both' ? undefined : invitedBy,
        guests: guests.map(({ id, _originalId, ...rest }) => ({
          id: _originalId,
          ...rest,
        })),
      });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update group');
    } finally {
      setIsSubmitting(false);
    }
  }, [validateStep, group, address, fetchedAddress, groupName, invitedBy, guests, onUpdateGroup, onCreateAddress, onUpdateAddress, onClose]);

  if (!isOpen || !group) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500/10 to-indigo-500/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Tag className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Group</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Step {getStepNumber(step)} of 4
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-100 dark:bg-gray-700 h-1">
          <div
            className="bg-blue-500 h-1 transition-all duration-300"
            style={{ width: `${getProgress(step)}%` }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {step === 'guests' && (
            <GuestsStep
              guests={guests}
              onAdd={addGuest}
              onRemove={removeGuest}
              onUpdate={updateGuest}
              onSetPrimary={setPrimaryContact}
            />
          )}

          {step === 'name' && (
            <NameStep
              groupName={groupName}
              onChange={setGroupName}
              suggestedName={
                guests.length === 1
                  ? `${guests[0]?.lastName || ''} Household`
                  : `The ${guests[0]?.lastName || ''} Family`
              }
            />
          )}

          {step === 'address' && <AddressStep address={address} onChange={setAddress} />}

          {step === 'settings' && (
            <SettingsStep
              invitedBy={invitedBy}
              onInvitedByChange={setInvitedBy}
              partnerNames={partnerNames}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleBack}
            disabled={step === 'guests' || isSubmitting}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg transition-colors',
              step === 'guests'
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {step === 'settings' ? (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function GuestsStep({
  guests,
  onAdd,
  onRemove,
  onUpdate,
  onSetPrimary,
}: {
  guests: GuestInput[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<GuestInput>) => void;
  onSetPrimary: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Edit Guests</h3>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
        >
          <UserPlus className="h-4 w-4" />
          Add Person
        </button>
      </div>

      <div className="space-y-3">
        {guests.map((guest, index) => (
          <div
            key={guest.id}
            className={cn(
              'p-4 rounded-xl border-2 transition-all',
              guest.isPrimaryContact
                ? 'border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10'
                : 'border-gray-200 dark:border-gray-600'
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Person {index + 1}
              </span>
              <div className="flex items-center gap-2">
                {!guest.isPrimaryContact && (
                  <button
                    onClick={() => onSetPrimary(guest.id)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Set as Primary
                  </button>
                )}
                {guest.isPrimaryContact && (
                  <span className="text-xs text-blue-600 font-medium">Primary Contact</span>
                )}
                {guests.length > 1 && (
                  <button
                    onClick={() => onRemove(guest.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={guest.firstName}
                onChange={(e) => onUpdate(guest.id, { firstName: e.target.value })}
                placeholder="First Name"
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <input
                type="text"
                value={guest.lastName}
                onChange={(e) => onUpdate(guest.id, { lastName: e.target.value })}
                placeholder="Last Name"
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <select
                value={guest.ageCategory}
                onChange={(e) => onUpdate(guest.id, { ageCategory: e.target.value as AgeCategory })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="adult">Adult</option>
                <option value="child">Child</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NameStep({
  groupName,
  onChange,
  suggestedName,
}: {
  groupName: string;
  onChange: (value: string) => void;
  suggestedName: string;
}) {
  const applySuggestion = () => {
    onChange(suggestedName);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Edit Group Name</h3>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Group Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={groupName}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., Smith Family or Johnson Household"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
          This name will appear on invitations and in your guest list.
        </p>
      </div>

      {suggestedName && suggestedName !== ' Household' && suggestedName !== 'The  Family' && (
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-600">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Tag className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Suggestion: <span className="text-gray-900 dark:text-white">{suggestedName}</span>
              </p>
              <button
                onClick={applySuggestion}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Use this suggestion →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddressStep({
  address,
  onChange,
}: {
  address: AddressInput;
  onChange: (address: AddressInput) => void;
}) {
  const updateField = (field: keyof AddressInput, value: string) => {
    onChange({ ...address, [field]: value });
  };

  const hasAddress = address.streetAddress || address.postalCode || address.city;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Edit Address</h3>

      {hasAddress && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800 mb-4">
          <p className="text-sm font-medium text-green-800 dark:text-green-300 mb-1">Current Address:</p>
          <p className="text-sm text-green-700 dark:text-green-400">
            {address.streetAddress} {address.houseNumber}<br />
            {address.postalCode} {address.city}<br />
            {address.country}
          </p>
        </div>
      )}

      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 mb-4">
        <div className="flex items-start gap-3">
          <Home className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <p className="text-sm text-blue-800 dark:text-blue-300">
            Update the address fields below. Changes will be saved when you click &quot;Save Changes&quot;.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Street Address
          </label>
          <input
            type="text"
            value={address.streetAddress}
            onChange={(e) => updateField('streetAddress', e.target.value)}
            placeholder="Main Street"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            House Nr
          </label>
          <input
            type="text"
            value={address.houseNumber}
            onChange={(e) => updateField('houseNumber', e.target.value)}
            placeholder="42"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Postal Code
          </label>
          <input
            type="text"
            value={address.postalCode}
            onChange={(e) => updateField('postalCode', e.target.value)}
            placeholder="1234 AB"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            City
          </label>
          <input
            type="text"
            value={address.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="Amsterdam"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Country
        </label>
        <input
          type="text"
          value={address.country}
          onChange={(e) => updateField('country', e.target.value)}
          placeholder="Netherlands"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}

function SettingsStep({
  invitedBy,
  onInvitedByChange,
  partnerNames,
}: {
  invitedBy: string;
  onInvitedByChange: (value: string) => void;
  partnerNames: { partner1?: string; partner2?: string };
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white">Invitation Settings</h3>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Who is inviting this group?
        </label>
        <div className="space-y-2">
          {[
            { value: 'both', label: 'Both of us', disabled: false },
            { value: 'partner1', label: partnerNames.partner1 || 'Partner 1', disabled: !partnerNames.partner1 },
            { value: 'partner2', label: partnerNames.partner2 || 'Partner 2', disabled: !partnerNames.partner2 },
          ].map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                option.disabled
                  ? 'opacity-50 cursor-not-allowed border-gray-100 dark:border-gray-700'
                  : invitedBy === option.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
              )}
            >
              <input
                type="radio"
                value={option.value}
                checked={invitedBy === option.value}
                onChange={(e) => onInvitedByChange(e.target.value)}
                disabled={option.disabled}
                className="w-4 h-4 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-gray-900 dark:text-white">{option.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function getStepNumber(step: EditStep): number {
  const numbers: Record<EditStep, number> = {
    guests: 1,
    name: 2,
    address: 3,
    settings: 4,
  };
  return numbers[step];
}

function getProgress(step: EditStep): number {
  const progress: Record<EditStep, number> = {
    guests: 0,
    name: 33,
    address: 66,
    settings: 100,
  };
  return progress[step];
}
