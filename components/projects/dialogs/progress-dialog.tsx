import { Dispatch, SetStateAction } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface ProgressDialogProps {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  progress: number;
  error: Error;
  isPending: boolean;
  isUploading: boolean;
  isError: boolean;
  mode: "edit" | "create";
}

const ProgressDialog = ({
  isOpen,
  setIsOpen,
  progress,
  error,
  isPending,
  isUploading,
  isError,
  mode,
}: ProgressDialogProps) => {
  const isSubmitting = isPending || isUploading;
  const isCreate = mode === "create";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(val) => {
        if (isSubmitting) return;
        setIsOpen(val);
      }}
      disablePointerDismissal
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>
            {isError
              ? `Project ${isCreate ? "creation" : "updation"} failed`
              : isSubmitting
                ? `${isCreate ? "Creating" : "Updating"} project`
                : `Project ${isCreate ? "created" : "updated"}`}
          </DialogTitle>
          <DialogDescription>
            {isError
              ? `Something went wrong while ${isCreate ? "creating" : "updating"} the project Please try again`
              : isSubmitting
                ? "Please wait while your project is being uploaded"
                : `Your project has been ${isCreate ? "created" : "updated"} successfully`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-4" aria-live="polite">
          {!isError && <Progress value={progress} className="w-full" />}
          <p
            className={`text-center text-sm ${isError ? "text-destructive" : "text-muted-foreground"}`}
          >
            {isError || error
              ? `${error}`
              : progress < 100
                ? `${isUploading ? "Uploading images" : "Saving project"}... ${progress}%`
                : "Done!"}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProgressDialog;
