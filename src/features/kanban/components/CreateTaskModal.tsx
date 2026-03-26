import { Dialog } from "@/components/ui/dialog";
import { TaskCreateForm } from "@/features/kanban/components/TaskCreateForm";

type CreateTaskModalProps = {
  open: boolean;
  userId: string;
  onClose: () => void;
};

/**
 * Keyboard-friendly create flow: Escape closes, focus returns via native `<dialog>`, validation before submit.
 */
export function CreateTaskModal({ open, userId, onClose }: CreateTaskModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New task"
      description="Starts in To Do. Only the title is required."
    >
      <TaskCreateForm open={open} userId={userId} onCancel={onClose} onSuccess={onClose} />
    </Dialog>
  );
}
