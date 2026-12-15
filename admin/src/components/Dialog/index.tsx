import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { cn } from "@/lib/utils";

interface DialogProps {
  buttonTitle?: string | React.ReactNode;
  title: string;
  titleDescription?: string;
  children: React.ReactNode;
  contentClassName?: string;
  dialogOpen: boolean;
  setDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function CustomDialog({
  buttonTitle,
  title,
  titleDescription,
  children,
  contentClassName,
  dialogOpen,
  setDialogOpen,
}: DialogProps) {
  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {buttonTitle ? <DialogTrigger asChild>{buttonTitle}</DialogTrigger> : null}
      <DialogContent
        className={cn(
          "gap-0 overflow-hidden p-0",
          contentClassName ??
            "w-[95vw] max-w-[95vw] sm:max-w-xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl",
        )}
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
      >
        <DialogHeader className="space-y-1 border-b border-gray-100 px-4 py-4 text-left sm:px-6 sm:py-5">
          <DialogTitle className="text-lg font-semibold text-gray-900">
            {title}
          </DialogTitle>
          {titleDescription ? (
            <DialogDescription className="text-sm text-gray-500">
              {titleDescription}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="max-h-[calc(90vh-88px)] overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
