import ConfirmModal from "@/components/ConfirmModal";
import useTranslation from "@/locale/useTranslation";
import { Plus } from "lucide-react";
import React, { useState } from "react";

type CancelOrderProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleCancelTrigger: (id: number, isDeleted?: boolean) => void;
  handleConfirmCancel: (remarks: string) => void;
};

export default function CancelOrderModal({
  open,
  setOpen,
  handleCancelTrigger,
  handleConfirmCancel,
}: CancelOrderProps) {
  const translate = useTranslation();
  const [remarks, setRemarks] = useState("");

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) setRemarks("");
    setOpen(nextOpen);
  };

  const handleConfirm = () => {
    handleConfirmCancel(remarks);
    setRemarks("");
  };

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleCancelTrigger(0);
        }}
        className="inline-flex items-center justify-center rounded-md p-0.5 transition hover:bg-red-50"
        aria-label={translate("Cancel")}
      >
        <Plus
          size={20}
          className="rotate-45 cursor-pointer text-red-500"
          aria-hidden
        />
      </button>

      <ConfirmModal
        open={open}
        onOpenChange={handleClose}
        title={translate("Cancel this sale?")}
        description={translate(
          "This will mark the sale as cancelled. Add a note explaining why.",
        )}
        confirmLabel={translate("Cancel Sale")}
        cancelLabel={translate("Keep Sale")}
        onConfirm={handleConfirm}
        variant="danger"
        size="sm"
        disableConfirm={remarks.trim().length === 0}
      >
        <label className="block space-y-2">
          <span className="text-sm font-medium text-gray-700">
            {translate("Cancellation remarks")}
          </span>
          <textarea
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            rows={3}
            className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            placeholder={translate("Enter cancellation remarks")}
          />
        </label>
      </ConfirmModal>
    </>
  );
}
