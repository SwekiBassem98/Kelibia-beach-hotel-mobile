import type { FlowLaunchContext } from '@/types/requests';

export interface FlowProps {
  visible: boolean;
  context: FlowLaunchContext;
  onClose: () => void;
}
