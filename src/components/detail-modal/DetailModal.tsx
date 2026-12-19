import { Modal } from '@/components/ui/Modal';
import { DetailView } from './DetailView';
import type { ComponentMetadata } from '@/types/component';

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  component: ComponentMetadata | null;
}

export function DetailModal({
  isOpen,
  onClose,
  component,
}: DetailModalProps): JSX.Element | null {
  if (!isOpen || !component) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={component.name}
      size="xl"
    >
      <DetailView component={component} />
    </Modal>
  );
}
