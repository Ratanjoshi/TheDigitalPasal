import { FaTrash } from "react-icons/fa";
import Button from "../Button";
import { IoReload } from "react-icons/io5";
import { MdGridView } from "react-icons/md";
import useTranslation from "@/locale/useTranslation";
import { useState } from "react";
import { ViewType } from "@/pages/Users";
import { IoMdList } from "react-icons/io";

interface PageHeaderType {
  hasAddButton: boolean;
  hasViewType?: boolean;
  hasSubText?: boolean;
  subText?: string | React.ReactNode;
  newButtonText?: string | React.ReactNode;
  viewType?: ViewType;
  toggleViewType?: (type: ViewType) => void;
  handleNewButton?: () => void;
  handleReloadButton?: () => void;
  /** Show reload control (default true). */
  hasReloadButton?: boolean;
  hasDeleteButton?: boolean;
  refetch?: () => void;
  handleDeleteButton?: () => void;
  children?: React.ReactNode;
  /** Tighter toolbar row (filters + actions on one line) */
  compact?: boolean;
}

export default function PageHeader({
  hasAddButton,
  hasViewType = false,
  hasSubText = false,
  subText,
  newButtonText,
  viewType,
  toggleViewType,
  handleNewButton,
  handleReloadButton,
  hasReloadButton = true,
  hasDeleteButton,
  refetch,
  handleDeleteButton,
  children,
  compact = false,
}: Readonly<PageHeaderType>) {
  const translate = useTranslation();
  const [isRotating, setIsRotating] = useState(false);

  const handleClick = () => {
    setIsRotating(true);
    handleReloadButton?.();
    refetch?.();
    setTimeout(() => setIsRotating(false), 1000);
  };

  const actionButtons = (
    <>
      {hasAddButton && (
        <Button
          className="page-action-btn min-w-0 flex-1 bg-primaryColor text-white hover:opacity-90 sm:flex-none"
          handleClick={handleNewButton}
        >
          {newButtonText}
        </Button>
      )}
      {hasReloadButton && (
        <Button
          className="page-action-btn page-action-btn-reload border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
          handleClick={handleClick}
          aria-label={translate("Reload")}
          title={translate("Reload")}
        >
          <span
            className={`inline-flex shrink-0 items-center justify-center ${
              isRotating ? "rotate-animation" : ""
            }`}
          >
            <IoReload size={16} aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">{translate("Reload")}</span>
        </Button>
      )}
      {hasDeleteButton && (
        <Button
          className="page-action-btn bg-red-500 text-white"
          handleClick={handleDeleteButton}
        >
          <FaTrash size={16} aria-hidden="true" />
          {translate("Delete")}
        </Button>
      )}
    </>
  );

  if (compact) {
    // Keep actions on one row (Add + icon Reload on mobile)
    if (!children) {
      return (
        <div className="flex w-full min-w-0 flex-row flex-nowrap items-center gap-2 sm:w-auto">
          {actionButtons}
        </div>
      );
    }

    // With children: stack on mobile, single row on sm+
    return (
      <div className="mt-3 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row sm:flex-wrap sm:items-center">
          {children}
        </div>
        <div className="flex w-full min-w-0 flex-row flex-nowrap items-center gap-2 sm:ml-auto sm:w-auto">
          {actionButtons}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-3 mt-2 sm:mb-[1.25rem] sm:mt-3">
      {hasViewType && (
        <div className="flex gap-[1rem]">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={viewType === "grid"}
            className="inline-flex items-center justify-center rounded-md p-1 transition hover:bg-gray-100"
            onClick={() => toggleViewType?.("grid")}
          >
            <MdGridView
              size={22}
              aria-hidden="true"
              className={`cursor-pointer ${
                viewType === "grid" ? "text-black" : "text-[#A4ADBB]"
              }`}
            />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={viewType === "list"}
            className="inline-flex items-center justify-center rounded-md p-1 transition hover:bg-gray-100"
            onClick={() => toggleViewType?.("list")}
          >
            <IoMdList
              size={22}
              aria-hidden="true"
              className={`cursor-pointer ${
                viewType === "list" ? "text-black" : "text-[#A4ADBB]"
              }`}
            />
          </button>
        </div>
      )}
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
        {children ? (
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {children}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {actionButtons}
        </div>
      </div>
      {hasSubText && (
        <div>
          <p className="font-[400] text-[0.9375rem] text-[#676c76]">
            {subText}
          </p>
        </div>
      )}
    </div>
  );
}
