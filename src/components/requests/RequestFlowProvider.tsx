import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { ActivityFlow } from '@/components/requests/flows/ActivityFlow';
import { HousekeepingFlow } from '@/components/requests/flows/HousekeepingFlow';
import { MaintenanceFlow } from '@/components/requests/flows/MaintenanceFlow';
import { MinibarFlow } from '@/components/requests/flows/MinibarFlow';
import { RestaurantFlow } from '@/components/requests/flows/RestaurantFlow';
import { RoomServiceFlow } from '@/components/requests/flows/RoomServiceFlow';
import { SpaFlow } from '@/components/requests/flows/SpaFlow';
import { SunbedFlow } from '@/components/requests/flows/SunbedFlow';
import { haptics } from '@/lib/haptics';
import type { FlowKind, FlowLaunchContext } from '@/types/requests';

interface RequestFlowContextValue {
  openFlow: (kind: FlowKind, context?: FlowLaunchContext) => void;
  closeFlow: () => void;
}

const RequestFlowContext = createContext<RequestFlowContextValue | null>(null);

interface ActiveFlow {
  key: number;
  kind: FlowKind;
  context: FlowLaunchContext;
}

const CLOSE_ANIMATION_MS = 300;

/**
 * Global host for the eight booking & request flows. Any screen can call
 * `openFlow(kind, context)` to launch a multi-step bottom sheet; closing keeps the
 * sheet mounted for its slide-out animation before unmounting it.
 */
export function RequestFlowProvider({ children }: { children: ReactNode }) {
  const [flow, setFlow] = useState<ActiveFlow | null>(null);
  const [visible, setVisible] = useState(false);
  const counter = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const openFlow = useCallback((kind: FlowKind, context: FlowLaunchContext = {}) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    counter.current += 1;
    setFlow({ key: counter.current, kind, context });
    setVisible(true);
    haptics.tap();
  }, []);

  const closeFlow = useCallback(() => {
    setVisible(false);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      setFlow(null);
    }, CLOSE_ANIMATION_MS);
  }, []);

  const value = useMemo(() => ({ openFlow, closeFlow }), [openFlow, closeFlow]);

  return (
    <RequestFlowContext.Provider value={value}>
      {children}
      {flow ? (
        <RequestFlowSheet
          key={flow.key}
          kind={flow.kind}
          context={flow.context}
          visible={visible}
          onClose={closeFlow}
        />
      ) : null}
    </RequestFlowContext.Provider>
  );
}

interface RequestFlowSheetProps {
  kind: FlowKind;
  context: FlowLaunchContext;
  visible: boolean;
  onClose: () => void;
}

function RequestFlowSheet({ kind, context, visible, onClose }: RequestFlowSheetProps) {
  switch (kind) {
    case 'restaurant':
      return <RestaurantFlow visible={visible} context={context} onClose={onClose} />;
    case 'spa':
      return <SpaFlow visible={visible} context={context} onClose={onClose} />;
    case 'housekeeping':
      return <HousekeepingFlow visible={visible} context={context} onClose={onClose} />;
    case 'maintenance':
      return <MaintenanceFlow visible={visible} context={context} onClose={onClose} />;
    case 'minibar':
      return <MinibarFlow visible={visible} context={context} onClose={onClose} />;
    case 'roomService':
      return <RoomServiceFlow visible={visible} context={context} onClose={onClose} />;
    case 'sunbed':
      return <SunbedFlow visible={visible} context={context} onClose={onClose} />;
    case 'activity':
      return <ActivityFlow visible={visible} context={context} onClose={onClose} />;
  }
}

export function useRequestFlow(): RequestFlowContextValue {
  const context = useContext(RequestFlowContext);
  if (!context) {
    throw new Error('useRequestFlow must be used within a RequestFlowProvider');
  }
  return context;
}
