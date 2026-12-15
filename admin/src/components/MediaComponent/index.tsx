import { FaFolder, FaPlus } from "react-icons/fa";
import { HiTrash } from "react-icons/hi";
import { MdArrowBackIos, MdEditSquare, MdPhotoLibrary } from "react-icons/md";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import {
  useCreateMediaCategoryMutation,
  useDeleteMediaCategoryMutation,
  useGetMediaByCategoryQuery,
  useListAllMediaQuery,
  useUpdateMediaCategoryByIdMutation,
  useUploadMediaMutation,
  useUploadVideoMutation, // Add this import
} from "../../redux/services/media";
import React, { useEffect, useRef, useState } from "react";
import { handleError, handleResponse } from "../../utils/responseHandler";
import { useDispatch } from "react-redux";
import {
  setSelectedMedia,
  setSelectMultipleMedia,
} from "../../redux/feature/mediaSlice";
import { useAppSelector } from "../../redux/store/hooks";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import useTranslation from "@/locale/useTranslation";
import Input from "../Input";
import { useForm } from "react-hook-form";
import { checkAccess } from "@/utils/accessHelper";
import Pagination from "../Pagination";
import { FolderPlus, X } from "lucide-react";

type MediaComponentProps = {
  title: string | React.ReactElement;
  handleConfirmImage: () => void;
  isMultiSelect?: boolean;
  open: boolean;
  setOpen:
    | React.Dispatch<React.SetStateAction<boolean>>
    | ((isOpen: boolean) => void);
  acceptFiles?: string;
  triggerClassName?: string;
};
export default function MediaComponent({
  title,
  handleConfirmImage,
  isMultiSelect = false,
  open,
  setOpen,
  acceptFiles = "image/*",
  triggerClassName = "",
}: Readonly<MediaComponentProps>) {
  const translate = useTranslation();
  const dispatch = useDispatch();

  const accessListFolder = checkAccess("Media Category");
  const accessListFile = checkAccess("Media");

  const modelRef = useRef<HTMLDivElement | null>(null);

  const { register, handleSubmit, reset } = useForm<{ name: string }>({
    defaultValues: { name: "" },
  });

  const [openModel, setOpenModel] = useState<boolean>(false);

  const [currentFolder, setCurrentFolder] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // Track which input is being edited
  const [inputValues, setInputValues] = useState<{ [key: number]: string }>({}); // Store input values dynamically
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [pageNumber, setPageNumber] = useState<number>(1);
  const [mediaCategoryPageNumber, setMediaCategoryPageNumber] =
    useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const selectedImage = isMultiSelect
    ? useAppSelector((state) => state.media.multipleSelectedImage)
    : useAppSelector((state) => state.media.selectedImage);

  const {
    data: mediaCategoryList,
    isSuccess: mediaCategorySuccess,
    refetch: mediaCategoryRefetch,
  } = useListAllMediaQuery({
    page: mediaCategoryPageNumber,
    limit: pageSize,
  });
  const [uploadImage] = useUploadMediaMutation();
  const [uploadVideo] = useUploadVideoMutation();

  const {
    data: media,
    isSuccess: mediaSuccess,
    refetch,
  } = useGetMediaByCategoryQuery(
    { id: currentFolder, pageNumber, limit: pageSize },
    {
      skip: currentFolder === null,
    },
  );

  useEffect(() => {
    if (mediaSuccess) {
      setPageNumber(media.data.page);
    }
  }, [media, mediaSuccess]);

  const [renameFolder] = useUpdateMediaCategoryByIdMutation();
  const [deleteFolder] = useDeleteMediaCategoryMutation();
  const [createFolder] = useCreateMediaCategoryMutation();

  const handleOpenModel = (event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    reset({ name: "" });
    setOpenModel(true);
  };

  const handleCloseModel = () => {
    setOpenModel(false);
    reset({ name: "" });
  };

  const handleDialogOpenChange = (nextOpen: boolean) => {
    // Keep Choose Image open while Create Folder is showing
    if (openModel && !nextOpen) return;
    if (!nextOpen) {
      handleCloseModel();
    }
    setOpen(nextOpen);
  };

  const handleCreateFolderSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // Stop bubbling into the parent product form
    event.preventDefault();
    event.stopPropagation();
    void handleSubmit(onSubmit)(event);
  };

  const handleEditClick = (index: number) => {
    setEditingIndex(index);
    setTimeout(() => inputRefs.current[index]?.focus(), 0);
  };

  const handleInputChange = (index: number, value: string) => {
    setInputValues((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const handleDeleteFolder = async (id: number) => {
    const response = await deleteFolder(id).unwrap();
    handleResponse({ res: response, onSuccess: () => {} });
  };

  const handleImageSelect = (path: string) => {
    if (isMultiSelect) {
      dispatch(setSelectMultipleMedia(path));
    } else {
      dispatch(setSelectedMedia(path));
    }

    if (modelRef.current) {
      modelRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const formData = new FormData();

      // Check if the file is a video
      const isVideo = file.type.startsWith("video/");

      formData.append(isVideo ? "video" : "image", file);

      if (currentFolder) {
        formData.append("mediaCategoryId", currentFolder);
      }

      try {
        const response = isVideo
          ? await uploadVideo(formData).unwrap()
          : await uploadImage(formData).unwrap();

        handleResponse({ res: response, onSuccess: () => {} });
      } catch (error) {
        console.error("Upload error:", error);
        handleError({ error });
      }
    }
  };

  const onSubmit = async (data: any) => {
    const response = await createFolder(data).unwrap();
    handleResponse({ res: response, onSuccess: handleCloseModel });
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleInputKeyDown = async (
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    id: number,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      const body = { name: inputValues[index] };
      const response = await renameFolder({ body, id }).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {},
      });
      setEditingIndex(null);
    }
  };

  const handleOpenFolder = (id: number) => {
    setCurrentFolder(id);
    setPageNumber(1);
  };

  const handleFolderClick = (id: number, index: number) => {
    if (editingIndex === index) return;
    handleOpenFolder(id);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= media.data.totalPages) {
      setPageNumber(page);
      refetch();
    }
  };

  const handleMediaCategoryPageChange = (page: number) => {
    if (page >= 1 && page <= mediaCategoryList.data.totalPages) {
      setMediaCategoryPageNumber(page);
      mediaCategoryRefetch();
    }
  };

  const handlePageSizeChange = (limit: number) => {
    setPageSize(limit);
    setPageNumber(1);
    setMediaCategoryPageNumber(1);
  };

  const mediaCategory = mediaCategoryList?.data?.data ?? [];
  const mediaItems = media?.data?.data ?? [];
  const isFolderView = currentFolder === null;
  const hasGalleryItems = isFolderView
    ? mediaCategory.length > 0
    : mediaItems.length > 0;

  // Update the button text to be more generic when accepting videos/other files
  const isAcceptingVideos = acceptFiles.includes("video");
  const fileButtonText = isAcceptingVideos ? "Choose File" : "Choose Image";

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange} modal>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={triggerClassName}
        >
          {typeof title === "string" ? translate(title) : title}
        </button>
      </DialogTrigger>
      <DialogContent
        ref={modelRef}
        className="flex w-[min(94vw,64rem)] max-h-[min(calc(100vh-3.5rem),52rem)] max-w-[64rem] flex-col gap-0 overflow-hidden p-0 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        onInteractOutside={(event) => {
          // Don't dismiss Choose Image while Create Folder overlay is open
          if (openModel) {
            event.preventDefault();
          }
        }}
        onPointerDownOutside={(event) => {
          if (openModel) {
            event.preventDefault();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (openModel) {
            event.preventDefault();
            handleCloseModel();
          }
        }}
      >
        <DialogHeader className="shrink-0 space-y-0 px-4 pb-2 pt-4 text-left sm:px-6 sm:pt-5">
          <DialogTitle>Choose Image</DialogTitle>
        </DialogHeader>

        <DialogDescription asChild>
          <div className="flex min-h-0 flex-col">
            <div className="flex shrink-0 justify-end gap-3 px-4 sm:px-6">
              {(Array.isArray(selectedImage) && selectedImage.length === 0) ||
              selectedImage === "" ? (
                <div className="flex gap-[1rem] overflow-x-auto scrollbar-hide">
                  {currentFolder !== null && (
                    <button
                      type="button"
                      className="bg-gray-400 px-[10px] py-[0.5rem] text-white rounded-[0.3rem] flex items-center gap-[10px]"
                      onClick={() => setCurrentFolder(null)}
                    >
                      <MdArrowBackIos size={18} />
                      Back
                    </button>
                  )}
                  {accessListFile.includes("add") && (
                    <button
                      type="button"
                      className={`bg-primaryColor px-[10px] py-[0.5rem] text-white rounded-[0.3rem] flex items-center gap-[10px] whitespace-nowrap ${
                        currentFolder ? "cursor-pointer" : "hidden"
                      }`}
                      onClick={handleButtonClick}
                      disabled={!currentFolder}
                    >
                      <MdPhotoLibrary size={22} />
                      {fileButtonText}
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptFiles}
                    onChange={handleFileSelect}
                    style={{ display: "none" }} // Hide the file input
                  />
                  {accessListFolder.includes("add") && (
                    <button
                      type="button"
                      className={`bg-primaryColor px-[10px] py-[0.5rem] text-white rounded-[0.3rem] flex items-center gap-[10px] whitespace-nowrap ${
                        currentFolder ? "hidden" : "cursor-pointer"
                      }`}
                      onClick={handleOpenModel}
                      disabled={!!currentFolder}
                    >
                      <FaPlus size={16} />
                      New Folder
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex w-full flex-col items-end gap-3">
                  {isMultiSelect &&
                    Array.isArray(selectedImage) &&
                    selectedImage.length > 0 && (
                      <div className="w-full rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Selected ({selectedImage.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedImage.map((path) => (
                            <button
                              key={path}
                              type="button"
                              className="relative h-16 w-16 overflow-hidden rounded-md border-2 border-primaryColor ring-2 ring-primaryColor/20"
                              onClick={() => handleImageSelect(path)}
                              title="Click to remove from selection"
                            >
                              <img
                                src={buildAssetUrl(path)}
                                alt="Selected"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  <button
                    type="button"
                    className="bg-primaryColor px-[10px] py-[0.5rem] text-white rounded-[0.3rem] flex items-center gap-[10px] cursor-pointer"
                    onClick={handleConfirmImage}
                  >
                    <MdPhotoLibrary size={22} />
                    Confirm Image
                  </button>
                </div>
              )}
            </div>

            {/* Fixed gallery viewport — tall enough to show ~2 folder rows */}
            <div className="mx-4 mt-3 flex h-[min(68vh,36rem)] min-h-[22rem] flex-col overflow-hidden sm:mx-6">
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
                {isFolderView && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
                    {mediaCategory?.map(
                      (each: { id: number; name: string }, index: number) => (
                        <button
                          key={each.id}
                          type="button"
                          className="relative flex aspect-square w-full cursor-pointer touch-manipulation bg-white flex-col items-center justify-center gap-2 border px-2 py-3 group md:px-3"
                          onClick={() => handleFolderClick(each.id, index)}
                          style={{ userSelect: "none" }}
                        >
                          {accessListFolder.includes("delete") && (
                            <HiTrash
                              size={18}
                              className="absolute left-2 top-2 z-10 text-red-500 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFolder(each.id);
                              }}
                            />
                          )}
                          {accessListFolder.includes("edit") && (
                            <MdEditSquare
                              size={18}
                              className="absolute right-2 top-2 z-10 text-primaryColor opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditClick(index);
                              }}
                            />
                          )}
                          <FaFolder
                            size={64}
                            className="h-14 w-14 shrink-0 text-yellow-500 group-hover:text-blue-500 sm:h-16 sm:w-16"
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
                            onChange={(e) =>
                              handleInputChange(index, e.target.value)
                            }
                            onKeyDown={(e) =>
                              handleInputKeyDown(e, index, each.id)
                            }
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
                )}

                {!isFolderView && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
                    {mediaItems.map(
                      (
                        each: {
                          id: number;
                          path: string;
                          name: string;
                          type?: string;
                        },
                        index: number,
                      ) => {
                        const isVideo =
                          each.path.match(/\.(mp4|webm|ogg|mov)$/i) ||
                          each.type === "video";

                        return (
                          <button
                            className={`relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center border p-2 transition-all md:p-3 ${
                              (typeof selectedImage === "string" &&
                                each.path === selectedImage) ||
                              (Array.isArray(selectedImage) &&
                                selectedImage.includes(each.path))
                                ? "border-2 border-black"
                                : "border hover:border-gray-400"
                            }`}
                            key={each.id ?? index}
                            onClick={() => handleImageSelect(each.path)}
                          >
                            {isVideo ? (
                              <div className="relative h-full max-h-[120px] w-full sm:max-h-[140px]">
                                <video
                                  src={buildAssetUrl(each.path)}
                                  className="h-full w-full object-cover"
                                  crossOrigin="anonymous"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                                  <span className="text-xl text-white sm:text-2xl">
                                    ▶
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <img
                                src={buildAssetUrl(each.path)}
                                alt="Gallery"
                                className="h-full max-h-[120px] w-full object-cover sm:max-h-[140px]"
                              />
                            )}
                            <p className="mt-1 line-clamp-1 w-full overflow-hidden bg-inherit text-center text-xs text-black sm:mt-2 sm:text-sm">
                              {each.name}
                            </p>
                          </button>
                        );
                      },
                    )}
                  </div>
                )}

                {!hasGalleryItems && (
                  <div className="flex h-full min-h-[12rem] flex-col items-center justify-center gap-2 text-center text-sm text-gray-500">
                    <MdPhotoLibrary size={36} className="text-gray-300" />
                    <p>
                      {isFolderView
                        ? "No folders yet. Create one to get started."
                        : "This folder has no images yet."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 px-2 sm:px-4">
              {isFolderView && mediaCategorySuccess && (
                <Pagination
                  media={mediaCategoryList}
                  handlePageChange={handleMediaCategoryPageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
              {!isFolderView && mediaSuccess && (
                <Pagination
                  media={media}
                  handlePageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </div>
          </div>
        </DialogDescription>

        {openModel ? (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center p-4"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseModel();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-folder-title"
              className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-[0_20px_40px_rgba(15,23,42,0.2)]"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primaryColor/10 text-primaryColor">
                  <FolderPlus className="h-4 w-4" strokeWidth={2.25} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3
                    id="create-folder-title"
                    className="text-base font-semibold text-gray-900"
                  >
                    Create Folder
                  </h3>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Name a folder to organize your media.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseModel}
                  className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateFolderSubmit} className="px-5 py-4">
                <Input
                  label="Folder name"
                  placeholder="e.g. Men's Shoes"
                  className="mb-5"
                  autoFocus
                  {...register("name", { required: true })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.stopPropagation();
                    }
                  }}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModel}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-primaryColor px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </DialogContent>
      </Dialog>
    </>
  );
}
