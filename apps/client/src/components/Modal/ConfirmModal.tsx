import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';

interface ConfirmModalProps {
  open: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title = 'Confirm',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal isOpen={open} onClose={onCancel} title={title}>
      <p className="mb-6">{message}</p>
      <div className="flex justify-end gap-2">
        <Button onClick={onCancel}>{cancelText}</Button>
        <Button variant="red" onClick={onConfirm}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
