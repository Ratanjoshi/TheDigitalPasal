import ConfirmModal from "@/components/ConfirmModal";
import useTranslation from "@/locale/useTranslation";
import type { MouseEvent } from "react";
import { TbTrashXFilled } from "react-icons/tb";

type DeleteButtonProps = {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function DeleteButton({ onClick }: DeleteButtonProps) {
  const translate = useTranslation();

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick(event);
      }}
      className="inline-flex items-center justify-center rounded-md p-0.5 transition hover:bg-red-50"
      aria-label={translate("Delete")}
    >
      <TbTrashXFilled
        size={22}
        aria-hidden="true"
        className="cursor-pointer text-red-500"
      />
    </button>
  );
}

type DeleteConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
};

export function DeleteConfirmModal({
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
  title,
  description,
  confirmLabel,
}: DeleteConfirmModalProps) {
  const translate = useTranslation();

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title={translate(title || "Do you want to delete this Item?")}
      description={translate(
        description ||
          "Are you sure you want to delete this item? You can restore it later from Settings → Recently Deleted (kept for 30 days).",
      )}
      confirmLabel={translate(confirmLabel || "Delete")}
      cancelLabel={translate("Cancel")}
      onConfirm={onConfirm}
      variant="danger"
      size="sm"
      isLoading={isLoading}
    />
  );
}
