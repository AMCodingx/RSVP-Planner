import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { RsvpGuest, GuestUpdate, RsvpGroupData, RsvpStep, RsvpSubmission } from '../types/rsvp.types';

interface UseRsvpReturn {
  step: RsvpStep;
  rsvpCode: string;
  groupData: RsvpGroupData | null;
  isLoading: boolean;
  error: string | null;
  setRsvpCode: (code: string) => void;
  handleCodeSubmit: () => Promise<void>;
  handleTokenAccess: (token: string) => void;
  submitRsvp: (submission: RsvpSubmission) => Promise<void>;
  goToStep: (step: RsvpStep) => void;
}

export function useRsvp(): UseRsvpReturn {
  const [step, setStep] = useState<RsvpStep>('code');
  const [rsvpCode, setRsvpCodeState] = useState('');
  const [groupData, setGroupData] = useState<RsvpGroupData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verifyCodeQuery = useQuery(
    api.groups.verifyRsvpCode,
    step === 'code' && rsvpCode.length >= 8 ? { code: rsvpCode } : 'skip'
  );

  const submitRsvpMutation = useMutation(api.guests.submitRsvpPublic);

  const isLoading = useMemo(() => {
    return step === 'code' && rsvpCode.length >= 8 && verifyCodeQuery === undefined;
  }, [step, rsvpCode, verifyCodeQuery]);

  const setRsvpCode = useCallback((code: string) => {
    setRsvpCodeState(code);
    setError(null);
  }, []);

  const handleCodeSubmit = useCallback(async () => {
    if (!verifyCodeQuery) return;

    if (verifyCodeQuery.isDeadlinePassed) {
      setStep('deadline');
      return;
    }

    setStep('loading');

    // Small delay for UX
    await new Promise(resolve => setTimeout(resolve, 500));

    setGroupData({
      token: verifyCodeQuery.token,
      groupName: verifyCodeQuery.groupName,
      guests: [],
      rsvpDeadline: verifyCodeQuery.rsvpDeadline,
      isDeadlinePassed: verifyCodeQuery.isDeadlinePassed,
    });
    setStep('form');
  }, [verifyCodeQuery]);

  const handleTokenAccess = useCallback((token: string) => {
    // This is handled by the component using useGroupWithGuests
    setStep('loading');
  }, []);

  const submitRsvp = useCallback(async (submission: RsvpSubmission) => {
    if (!groupData) return;

    try {
      await submitRsvpMutation({
        token: groupData.token,
        updates: submission.updates,
        newsletterEmail: submission.newsletterEmail,
      });
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit RSVP');
      throw err;
    }
  }, [groupData, submitRsvpMutation]);

  const goToStep = useCallback((newStep: RsvpStep) => {
    setStep(newStep);
  }, []);

  return {
    step,
    rsvpCode,
    groupData,
    isLoading,
    error,
    setRsvpCode,
    handleCodeSubmit,
    handleTokenAccess,
    submitRsvp,
    goToStep,
  };
}

interface UseGroupWithGuestsReturn {
  data: {
    group: { _id: string; name: string; rsvpCode: string };
    guests: RsvpGuest[];
    rsvpDeadline?: number;
    isDeadlinePassed: boolean;
  } | null;
  isLoading: boolean;
}

export function useGroupWithGuests(token: string | null): UseGroupWithGuestsReturn {
  const data = useQuery(
    api.groups.getGroupWithGuestsPublic,
    token ? { token } : 'skip'
  );

  return {
    data: data ?? null,
    isLoading: token !== null && data === undefined,
  };
}

interface UseWeddingInfoReturn {
  weddingInfo: {
    couple: {
      partner1FirstName: string;
      partner1LastName: string;
      partner2FirstName: string;
      partner2LastName: string;
      weddingDate?: number;
    } | null;
    venue: { name: string; ceremonyStartTime?: number } | null;
  } | null;
  isLoading: boolean;
}

export function useWeddingInfo(token: string | null): UseWeddingInfoReturn {
  const data = useQuery(
    api.couples.getWeddingInfoPublic,
    token ? { token } : 'skip'
  );

  return {
    weddingInfo: data ?? null,
    isLoading: token !== null && data === undefined,
  };
}
