import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';

interface FormModalProps {
  isOpen: boolean;
  title: string;
  submitText?: string;
  cancelText?: string;
  onCancel: () => void;
  onSubmit: () => void; // parent wires RHF's handleSubmit(() => onSubmit())
  footer?: React.ReactNode; // optional override
  children: React.ReactNode; // your form fields
  disabled?: boolean;
}

export const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  title,
  submitText = 'Save',
  cancelText = 'Cancel',
  onCancel,
  onSubmit,
  footer,
  children,
  disabled,
}) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (disabled) {
      // Prevent form submission when disabled
      return;
    }
    onSubmit();
  };

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {children}
        {footer ?? (
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="none" onClick={onCancel} disabled={disabled}>
              {cancelText}
            </Button>
            <Button type="submit" variant="blue" disabled={disabled}>
              {submitText}
            </Button>
          </div>
        )}
      </form>
    </Modal>
  );
};
