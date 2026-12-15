import { FaFolder, FaPlus } from "react-icons/fa";
import {
  MdEditSquare,
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
} from "react-icons/md";
import Model from "@/components/Model";
import { useState, useRef } from "react";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useForm } from "react-hook-form";
import {
  useCreateMediaCategoryMutation,
  useDeleteMediaCategoryMutation,
  useListAllMediaQuery,
  useUpdateMediaCategoryByIdMutation,
} from "../../redux/services/media";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useNavigate } from "react-router-dom";
import useTranslation from "@/locale/useTranslation";
import { MEDIA_LIST_ROUTE } from "@/routes/routeNames";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { checkAccess } from "@/utils/accessHelper";

export default function Media() {
  const translate = useTranslation();
  const navigate = useNavigate();

  const accessList = checkAccess("Media Category");

  const [open, setOpen] = useState<boolean>(false);
  const [openModel, setOpenModel] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // Track which input is being edited
  const [inputValues, setInputValues] = useState<{ [key: number]: string }>({}); // Store input values dynamically
  const inputRefs = useRef<(HTMLTextAreaElement | null)[]>([]); // Store refs for all textarea inputs
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const { register, handleSubmit, reset } = useForm();

  const {
    data: mediaCategoryList,
    isSuccess: mediaCategorySuccess,
  } = useListAllMediaQuery({ page: pageNumber, limit: pageSize });
  const [createFolder] = useCreateMediaCategoryMutation();
  const [renameFolder] = useUpdateMediaCategoryByIdMutation();
  const [deleteFolder] = useDeleteMediaCategoryMutation();

  const handleOpenModel = () => {
    setOpenModel(true);
  };

  const handleCloseModel = () => {
    setOpenModel(false);
    reset();
  };

  const onSubmit = async (data: any) => {
    try {
      const response = await createFolder(data).unwrap();
      handleResponse({ res: response, onSuccess: handleCloseModel });
    } catch (error) {
      handleError({ error });
    } finally {
      handleCloseModel();
    }
  };

  const handleEditClick = (index: number) => {
    setEditingIndex(index); // Set the editing index
    setTimeout(() => inputRefs.current[index]?.focus(), 0); // Focus on the input
  };

  const handleInputChange = (index: number, value: string) => {
    setInputValues((prev) => ({
      ...prev,
      [index]: value, // Dynamically update the value for the input at the specified index
    }));
  };

  const totalPages = mediaCategoryList?.data?.totalPages ?? 1;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setPageNumber(page);
  };

  const handlePageSizeChange = (limit: number) => {
    setPageSize(limit);
    setPageNumber(1);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteFolder(deleteId).unwrap();
      handleResponse({ res: response, onSuccess: () => {} });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpen(false);
    }
  };

  const handleInputKeyDown = async (
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    id: number,
  ) => {
    if (event.key === "Enter") {
      const body = { name: inputValues[index] };
      const response = await renameFolder({ body, id }).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {},
      });
      setEditingIndex(null);
    }
  };

  const mediaCategory = mediaCategoryList?.data?.data ?? [];

  return (
    <div className="mt-4 flex flex-col gap-4 md:mt-6 md:gap-5">
      <div className="flex justify-end">
        {accessList.includes("add") && (
          <button
            className="bg-primaryColor px-[10px] py-[0.5rem] text-white rounded-[0.3rem] flex items-center gap-[10px] cursor-pointer"
            onClick={handleOpenModel}
          >
            <FaPlus size={16} />
            {translate("New Folder")}
          </button>
        )}
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {mediaCategory?.map(
          (each: { id: number; name: string }, index: number) => (
            <button
              key={each.id}
              type="button"
              className="relative flex aspect-square w-full cursor-pointer touch-manipulation bg-white flex-col items-center justify-center gap-2 border px-2 py-3 group md:px-3"
              onClick={() => {
                if (editingIndex === index) return;
                navigate(`${MEDIA_LIST_ROUTE}${each.id}`);
              }}
              style={{ userSelect: "none" }}
            >
              {accessList.includes("delete") && (
                <div className="absolute left-2 top-2 z-10 text-red-500 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100">
                  <DeleteButton onClick={() => handleDeleteTrigger(each.id)} />
                </div>
              )}
              {accessList.includes("edit") && (
                <MdEditSquare
                  className="absolute right-2 top-2 z-10 text-[#0090DD] opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditClick(index);
                  }}
                />
              )}
              <FaFolder
                size={80}
                className="h-16 w-16 shrink-0 text-yellow-500 group-hover:text-blue-500 sm:h-20 sm:w-20"
              />
              <textarea
                ref={(el) => (inputRefs.current[index] = el)}
                className={`h-10 min-h-10 max-h-10 w-full resize-none overflow-hidden break-words whitespace-pre-wrap bg-inherit text-center text-xs leading-5 text-black sm:text-sm ${
                  editingIndex === index
                    ? "pointer-events-auto"
                    : "pointer-events-none"
                }`}
                value={
                  inputValues[index] !== undefined
                    ? inputValues[index]
                    : each.name
                }
                disabled={editingIndex !== index}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={(e) => handleInputKeyDown(e, index, each.id)}
                onClick={(e) => {
                  if (editingIndex === index) {
                    e.stopPropagation();
                  }
                }}
                rows={2}
              />
            </button>
          ),
        )}
      </div>

      {mediaCategorySuccess && (
        <div className="border-t border-gray-200 px-1 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              Show:
              <select
                aria-label="Items per page"
                value={pageSize}
                className="bg-white border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              >
                {[10, 25, 50, 100].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
              entries
            </div>

            <div className="flex items-center gap-2">
              <button
                className={`p-2 rounded-md border text-gray-700 hover:bg-gray-100 transition ${
                  mediaCategoryList.data.page === 1 ||
                  mediaCategoryList.data.total === 0
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={
                  mediaCategoryList.data.page === 1 ||
                  mediaCategoryList.data.total === 0
                }
                onClick={() =>
                  handlePageChange(mediaCategoryList.data.page - 1)
                }
                aria-label="Previous Page"
              >
                <MdKeyboardArrowLeft size={18} />
              </button>
              <span className="text-sm text-gray-700">
                Page {mediaCategoryList.data.page} of{" "}
                {mediaCategoryList.data.totalPages}
              </span>
              <button
                className={`p-2 rounded-md border text-gray-700 hover:bg-gray-100 transition ${
                  mediaCategoryList.data.page ===
                    mediaCategoryList.data.totalPages ||
                  mediaCategoryList.data.total === 0
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={
                  mediaCategoryList.data.page ===
                    mediaCategoryList.data.totalPages ||
                  mediaCategoryList.data.total === 0
                }
                onClick={() =>
                  handlePageChange(mediaCategoryList.data.page + 1)
                }
                aria-label="Next Page"
              >
                <MdKeyboardArrowRight size={18} />
              </button>
            </div>

            <div className="text-sm text-gray-700">
              Total: {mediaCategoryList.data.total}
            </div>
          </div>
        </div>
      )}
      <Model
        title={translate("Create Folder")}
        isOpen={openModel}
        onClose={handleCloseModel}
      >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void handleSubmit(onSubmit)(event);
            }}
          >
            <Input
              label={translate("Folder Name")}
              placeholder="Enter Folder Name"
              className="mb-[1rem]"
              {...register("name")}
            />
            <Button type="submit" className="submit-button">
              <div className="flex justify-center items-center gap-[0.5rem]">
                {translate("Submit")}
              </div>
            </Button>
          </form>
      </Model>
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </div>
  );
}
