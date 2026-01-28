import { useState, useCallback } from 'react';
import { X, UserPlus, Users, Home, Loader2, ChevronRight, ChevronLeft, Check, Trash2, Tag, Copy } from 'lucide-react';
import { cn } from '../../../shared/lib/utils';
import type { AgeCategory } from '../types';
import type { Id } from '../../../../convex/_generated/dataModel';

type WizardStep = 'type' | 'address' | 'guests' | 'name' | 'settings' | 'success';

type GroupType = 'single' | 'couple' | 'family';

interface GuestInput {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  ageCategory: AgeCategory;
  isPrimaryContact: boolean;
}

interface AddressInput {
  streetAddress: string;
  houseNumber?: string;
  postalCode: string;
  city: string;
  country: string;
}

interface AddGroupWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    groupName: string;
    addressId?: Id<'addresses'>;
    invitedByUserId?: string;
    guests: Omit<GuestInput, 'id'>[];
  }) => Promise<{ groupId: string; rsvpCode: string } | undefined>;
  onCreateAddress: (address: AddressInput) => Promise<Id<'addresses'>>;
  partnerNames: { partner1?: string; partner2?: string };
}

export function AddGroupWizard({
  isOpen,
  onClose,
  onSubmit,
  onCreateAddress,
  partnerNames,
}: AddGroupWizardProps) {
  const [step, setStep] = useState<WizardStep>('type');
  const [groupType, setGroupType] = useState<GroupType>('single');
  const [address, setAddress] = useState<AddressInput>({
    streetAddress: '',
    houseNumber: '',
    postalCode: '',
    city: '',
    country: 'Netherlands',
  });
  const [guests, setGuests] = useState<GuestInput[]>([
    { id: '1', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: true },
  ]);
  const [invitedBy, setInvitedBy] = useState<string>('both');
  const [groupName, setGroupName] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdGroup, setCreatedGroup] = useState<{ groupId: string; rsvpCode: string } | null>(null);

  const resetForm = useCallback(() => {
    setStep('type');
    setGroupType('single');
    setAddress({
      streetAddress: '',
      houseNumber: '',
      postalCode: '',
      city: '',
      country: 'Netherlands',
    });
    setGuests([{ id: '1', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: true }]);
    setInvitedBy('both');
    setGroupName('');
    setError('');
    setCreatedGroup(null);
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  }, [isSubmitting, resetForm, onClose]);

  const addGuest = useCallback(() => {
    const newId = String(guests.length + 1);
    setGuests(prev => [...prev, { id: newId, firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: false }]);
  }, [guests.length]);

  const removeGuest = useCallback((id: string) => {
    if (guests.length <= 1) return;
    setGuests(prev => {
      const filtered = prev.filter(g => g.id !== id);
      if (!filtered.some(g => g.isPrimaryContact) && filtered.length > 0) {
        filtered[0].isPrimaryContact = true;
      }
      return filtered;
    });
  }, [guests.length]);

  const updateGuest = useCallback((id: string, updates: Partial<GuestInput>) => {
    setGuests(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }, []);

  const setPrimaryContact = useCallback((id: string) => {
    setGuests(prev => prev.map(g => ({ ...g, isPrimaryContact: g.id === id })));
  }, []);

  const validateStep = useCallback((): boolean => {
    setError('');

    switch (step) {
      case 'address':
        if (!address.streetAddress.trim()) {
          setError('Street address is required');
          return false;
        }
        if (!address.postalCode.trim()) {
          setError('Postal code is required');
          return false;
        }
        if (!address.city.trim()) {
          setError('City is required');
          return false;
        }
        return true;

      case 'guests':
        // Check minimum guests based on type
        if (groupType === 'couple' && guests.length < 2) {
          setError('A couple must have at least 2 people');
          return false;
        }
        if (groupType === 'family' && guests.length < 3) {
          setError('A family must have at least 3 people (e.g., 2 adults + 1 child)');
          return false;
        }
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
        if (!guests.some(g => g.isPrimaryContact)) {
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

      default:
        return true;
    }
  }, [step, address, guests, groupName]);

  const initializeGuestsForType = useCallback((type: GroupType) => {
    switch (type) {
      case 'single':
        setGuests([
          { id: '1', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: true },
        ]);
        break;
      case 'couple':
        setGuests([
          { id: '1', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: true },
          { id: '2', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: false },
        ]);
        break;
      case 'family':
        // Family: 2 adults + 1 child minimum
        setGuests([
          { id: '1', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: true },
          { id: '2', firstName: '', lastName: '', ageCategory: 'adult', isPrimaryContact: false },
          { id: '3', firstName: '', lastName: '', ageCategory: 'child', isPrimaryContact: false },
        ]);
        break;
    }
  }, []);

  const handleGroupTypeChange = useCallback((type: GroupType) => {
    setGroupType(type);
    initializeGuestsForType(type);
  }, [initializeGuestsForType]);

  const handleNext = useCallback(() => {
    if (!validateStep()) return;

    const stepFlow: Record<WizardStep, WizardStep> = {
      type: 'address',
      address: 'guests',
      guests: 'name',
      name: 'settings',
      settings: 'success',
      success: 'success',
    };

    // Initialize guests when moving from type to address (first time)
    if (step === 'type') {
      initializeGuestsForType(groupType);
    }

    setStep(stepFlow[step]);
  }, [step, validateStep, groupType, initializeGuestsForType]);

  const handleBack = useCallback(() => {
    const stepFlow: Record<WizardStep, WizardStep> = {
      type: 'type',
      address: 'type',
      guests: 'address',
      name: 'guests',
      settings: 'name',
      success: 'success',
    };

    setStep(stepFlow[step]);
  }, [step]);

  const handleSubmit = useCallback(async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    setError('');

    try {
      let addressId: Id<'addresses'> | undefined;
      
      if (address.streetAddress) {
        addressId = await onCreateAddress(address);
      }

      const result = await onSubmit({
        groupName: groupName.trim(),
        addressId,
        invitedByUserId: invitedBy === 'both' ? undefined : invitedBy,
        guests: guests.map(({ id, ...rest }) => rest),
      });

      if (result) {
        setCreatedGroup(result);
        setStep('success');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create group');
    } finally {
      setIsSubmitting(false);
    }
  }, [validateStep, address, guests, invitedBy, onCreateAddress, onSubmit]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-rose-500/10 to-pink-500/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-500 rounded-lg">
              <UserPlus className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Add Invitation Group
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Step {getStepNumber(step)} of 5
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
            className="bg-rose-500 h-1 transition-all duration-300"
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

          {step === 'type' && (
            <TypeStep groupType={groupType} onChange={handleGroupTypeChange} />
          )}

          {step === 'address' && (
            <AddressStep address={address} onChange={setAddress} />
          )}

          {step === 'guests' && (
            <GuestsStep
              guests={guests}
              groupType={groupType}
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
              suggestedName={guests.length === 1
                ? `${guests[0]?.lastName || ''} Household`
                : `The ${guests[0]?.lastName || ''} Family`}
            />
          )}

          {step === 'settings' && (
            <SettingsStep
              invitedBy={invitedBy}
              onInvitedByChange={setInvitedBy}
              partnerNames={partnerNames}
            />
          )}

          {step === 'success' && createdGroup && (
            <SuccessStep rsvpCode={createdGroup.rsvpCode} onClose={handleClose} />
          )}
        </div>

        {/* Footer */}
        {step !== 'success' && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleBack}
              disabled={step === 'type' || isSubmitting}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg transition-colors',
                step === 'type' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              )}
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>

            {step === 'settings' ? (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Group
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TypeStep({
  groupType,
  onChange,
}: {
  groupType: GroupType;
  onChange: (type: GroupType) => void;
}) {
  const options: { value: GroupType; label: string; description: string; icon: typeof UserPlus }[] = [
    {
      value: 'single',
      label: 'Single Person',
      description: 'One person living alone',
      icon: UserPlus,
    },
    {
      value: 'couple',
      label: 'Couple',
      description: 'Two people living together',
      icon: Users,
    },
    {
      value: 'family',
      label: 'Family',
      description: 'Family with children',
      icon: Home,
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
        What type of group are you inviting?
      </h3>

      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'w-full p-4 rounded-xl border-2 text-left transition-all',
            groupType === option.value
              ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
              : 'border-gray-200 dark:border-gray-600 hover:border-rose-300 dark:hover:border-rose-700'
          )}
        >
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'p-3 rounded-xl',
                groupType === option.value
                  ? 'bg-rose-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
              )}
            >
              <option.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{option.label}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
            </div>
            {groupType === option.value && (
              <Check className="h-5 w-5 text-rose-500 ml-auto" />
            )}
          </div>
        </button>
      ))}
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

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
        Where should we send the invitation?
      </h3>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={address.streetAddress}
            onChange={(e) => updateField('streetAddress', e.target.value)}
            placeholder="Main Street"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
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
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Postal Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={address.postalCode}
            onChange={(e) => updateField('postalCode', e.target.value)}
            placeholder="1234 AB"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={address.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="Amsterdam"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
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
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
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
  groupType: GroupType;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<GuestInput>) => void;
  onSetPrimary: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Who are you inviting?
        </h3>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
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
                ? 'border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-900/10'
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
                    className="text-xs text-rose-600 hover:text-rose-700 font-medium"
                  >
                    Set as Primary
                  </button>
                )}
                {guest.isPrimaryContact && (
                  <span className="text-xs text-rose-600 font-medium">Primary Contact</span>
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
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
              />
              <input
                type="text"
                value={guest.lastName}
                onChange={(e) => onUpdate(guest.id, { lastName: e.target.value })}
                placeholder="Last Name"
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <select
                value={guest.ageCategory}
                onChange={(e) => onUpdate(guest.id, { ageCategory: e.target.value as AgeCategory })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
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
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
        What should we call this group?
      </h3>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Group Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={groupName}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., Smith Family or Johnson Household"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
          This name will appear on invitations and in your guest list.
        </p>
      </div>

      {suggestedName && suggestedName !== ' Household' && suggestedName !== 'The  Family' && (
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-600">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
              <Tag className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Suggestion: <span className="text-gray-900 dark:text-white">{suggestedName}</span>
              </p>
              <button
                onClick={applySuggestion}
                className="text-sm text-rose-600 hover:text-rose-700 font-medium"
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
      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
        Final details
      </h3>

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
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-rose-300'
              )}
            >
              <input
                type="radio"
                value={option.value}
                checked={invitedBy === option.value}
                onChange={(e) => onInvitedByChange(e.target.value)}
                disabled={option.disabled}
                className="w-4 h-4 text-rose-500 focus:ring-rose-500"
              />
              <span className="text-gray-900 dark:text-white">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>💡 Tip:</strong> Guests can subscribe to wedding updates when they RSVP. They'll enter their email on the RSVP page.
        </p>
      </div>
    </div>
  );
}

function SuccessStep({
  rsvpCode,
  onClose,
}: {
  rsvpCode: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rsvpCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
        <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        Group Created Successfully!
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Your invitation group has been created with the following RSVP code:
      </p>
      <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-6 mb-6">
        <p className="text-3xl font-mono font-bold text-rose-600 tracking-wider">
          {rsvpCode}
        </p>
        <button
          onClick={handleCopy}
          className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-lg transition-colors border border-gray-200 dark:border-gray-500"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-500" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Code
            </>
          )}
        </button>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
          Write this on the invitation card
        </p>
      </div>
      <button
        onClick={onClose}
        className="px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors"
      >
        Done
      </button>
    </div>
  );
}

function getStepNumber(step: WizardStep): number {
  const numbers: Record<WizardStep, number> = {
    type: 1,
    address: 2,
    guests: 3,
    name: 4,
    settings: 5,
    success: 5,
  };
  return numbers[step];
}

function getProgress(step: WizardStep): number {
  const progress: Record<WizardStep, number> = {
    type: 0,
    address: 20,
    guests: 40,
    name: 60,
    settings: 80,
    success: 100,
  };
  return progress[step];
}
