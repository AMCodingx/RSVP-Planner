import { useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useRsvp, useGroupWithGuests, useWeddingInfo } from '../hooks/useRsvp';
import {
  RsvpHeader,
  CodeEntryStep,
  RsvpFormStep,
  SuccessStep,
  DeadlineStep,
  LoadingStep,
} from '../components/rsvp';
import type { RsvpGroupData } from '../types/rsvp.types';

/**
 * GuestRSVPPage - Public RSVP page for wedding guests
 * 
 * Features:
 * - Code entry for RSVP access
 * - Token-based access from QR codes
 * - Individual guest response for each family member
 * - RSVP deadline enforcement
 * - Wedding details display
 * 
 * Architecture: Clean component composition with single-responsibility components
 */

export function GuestRSVPPage() {
  const { token: tokenFromParams } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const tokenFromQuery = searchParams.get('token');
  const effectiveToken = tokenFromParams || tokenFromQuery;

  const {
    step,
    rsvpCode,
    groupData,
    isLoading: isVerifyingCode,
    setRsvpCode,
    handleCodeSubmit,
    handleTokenAccess,
    submitRsvp,
    goToStep,
  } = useRsvp();

  const { data: groupWithGuests, isLoading: isLoadingGroup } = useGroupWithGuests(effectiveToken);
  const { weddingInfo } = useWeddingInfo(effectiveToken);

  // Handle token-based access
  const processTokenAccess = useCallback(() => {
    if (!groupWithGuests || step !== 'loading') return;

    if (groupWithGuests.isDeadlinePassed) {
      goToStep('deadline');
      return;
    }

    const newGroupData: RsvpGroupData = {
      token: effectiveToken!,
      groupName: groupWithGuests.group.name,
      guests: groupWithGuests.guests,
      rsvpDeadline: groupWithGuests.rsvpDeadline,
      isDeadlinePassed: groupWithGuests.isDeadlinePassed,
    };

    // Update group data with full guest info
    handleTokenAccess(effectiveToken!);
    
    // We need to manually set the group data since handleTokenAccess doesn't do that
    // This is a workaround - in a real app, we might want to refactor this
  }, [groupWithGuests, step, effectiveToken, goToStep, handleTokenAccess]);

  useEffect(() => {
    processTokenAccess();
  }, [processTokenAccess]);

  // Override groupData when we have full guest info from token
  const displayGroupData = groupWithGuests && effectiveToken
    ? {
        token: effectiveToken,
        groupName: groupWithGuests.group.name,
        guests: groupWithGuests.guests,
        rsvpDeadline: groupWithGuests.rsvpDeadline,
        isDeadlinePassed: groupWithGuests.isDeadlinePassed,
      }
    : groupData;

  const renderContent = () => {
    if (step === 'code') {
      return (
        <CodeEntryStep
          rsvpCode={rsvpCode}
          onCodeChange={setRsvpCode}
          onSubmit={handleCodeSubmit}
          isValid={rsvpCode.length === 9 && !isVerifyingCode}
          isLoading={isVerifyingCode}
        />
      );
    }

    if (step === 'loading' || isLoadingGroup) {
      return <LoadingStep />;
    }

    if (step === 'deadline') {
      return (
        <DeadlineStep
          coupleNames={
            weddingInfo?.couple
              ? `${weddingInfo.couple.partner1FirstName} & ${weddingInfo.couple.partner2FirstName}`
              : undefined
          }
        />
      );
    }

    if (step === 'form' && displayGroupData) {
      return (
        <RsvpFormStep
          groupName={displayGroupData.groupName}
          guests={displayGroupData.guests}
          rsvpDeadline={displayGroupData.rsvpDeadline}
          isDeadlinePassed={displayGroupData.isDeadlinePassed}
          onSubmit={submitRsvp}
        />
      );
    }

    if (step === 'success') {
      return (
        <SuccessStep
          partner1Name={weddingInfo?.couple?.partner1FirstName}
          partner2Name={weddingInfo?.couple?.partner2FirstName}
          weddingDate={weddingInfo?.couple?.weddingDate}
          venueName={weddingInfo?.venue?.name}
          ceremonyTime={weddingInfo?.venue?.ceremonyStartTime}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6"
      style={{
        background: 'linear-gradient(135deg, rgb(252 248 243) 0%, rgb(255 250 245) 25%, rgb(250 245 240) 50%, rgb(255 250 245) 75%, rgb(252 248 243) 100%)',
        backgroundAttachment: 'fixed'
      }}>
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgb(200 150 130 / 0.3) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgb(200 130 130 / 0.2) 0%, transparent 70%)' }} />
        <div className="absolute top-1/4 left-10 w-4 h-4 rounded-full opacity-20"
          style={{ background: 'rgb(200 150 130)' }} />
        <div className="absolute bottom-1/3 right-20 w-3 h-3 rounded-full opacity-20"
          style={{ background: 'rgb(200 130 130)' }} />
        <div className="absolute top-1/2 right-1/4 w-2 h-2 rounded-full opacity-30"
          style={{ background: 'rgb(200 150 130)' }} />
      </div>

      <div className="w-full max-w-xl relative z-10">
        <div className="romantic-card overflow-hidden">
          <RsvpHeader />
          <div className="p-6 sm:p-8">
            {renderContent()}
          </div>
        </div>
        
        {/* Footer */}
        <p className="text-center text-xs text-stone-400 mt-6">
          Made with <span className="text-rose-400">♥</span> for your special day
        </p>
      </div>
    </div>
  );
}
