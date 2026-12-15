import PageHeader from "@/components/PageHeader";
import useTranslation from "@/locale/useTranslation";
import { checkAccess } from "@/utils/accessHelper";
import { useState } from "react";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { PaginationType } from "@/types/commonTypes";
import {
  useDeleteProductCategoryByIdMutation,
  useListAllProductCategoryQuery,
} from "@/redux/services/productCategory";
import { useNavigate } from "react-router-dom";
import { PRODUCT_CATEGORY_ADD_ROUTE } from "@/routes/routeNames";
import DraggableTable from "@/components/Table/dragableTable";
import { ChartBarStacked, Search } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";

export default function ProductCategory() {
  const translate = useTranslation();
  const navigate = useNavigate();
  const accessList = checkAccess("Product Category");

  const [query, setQuery] = useState({ page: 1, limit: 10 });
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(searchTerm, 350);

  const {
    data: allProductCategory,
    isSuccess: success,
    isLoading: loading,
    isFetching: fetching,
    refetch,
  } = useListAllProductCategoryQuery({
    ...query,
    name: debouncedSearch,
  });
  const [deleteProductCategory] = useDeleteProductCategoryByIdMutation();

  const handleNewUser = (id: number | null) => {
    id === null
      ? navigate(PRODUCT_CATEGORY_ADD_ROUTE)
      : navigate(`${PRODUCT_CATEGORY_ADD_ROUTE}${id}`);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteProductCategory(deleteId).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          setOpen(false);
          refetch();
        },
      });
      if (!response?.success) {
        setOpen(false);
      }
    } catch (error) {
      handleError({ error });
      setOpen(false);
    }
  };

  const pagination = {
    page:
      allProductCategory?.data?.total === 0
        ? 0
        : allProductCategory?.data?.page,
    limit: allProductCategory?.data?.limit,
    total: allProductCategory?.data?.total,
    totalPages: allProductCategory?.data?.totalPages,
  };

  const handlePagination = (nextPagination: PaginationType) => {
    setQuery((prev) => ({
      ...prev,
      ...nextPagination,
    }));
    refetch();
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setQuery((prev) => ({ ...prev, page: 1 }));
  };

  const tableHeaders = [
    "Product Category",
    (accessList.includes("edit") || accessList.includes("delete")) && "Actions",
  ].filter(Boolean) as string[];

  const tableData =
    success && allProductCategory?.data?.data
      ? allProductCategory.data.data.map(({ id, name }) => [
          id,
          <div className="flex min-w-[180px] items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primaryColor/10 text-primaryColor">
              <ChartBarStacked size={16} strokeWidth={1.75} />
            </span>
            <span className="font-medium text-gray-900">{name}</span>
          </div>,
          <div className="inline-flex items-center justify-center gap-2">
            {accessList.includes("edit") && (
              <button
                type="button"
                onClick={() => handleNewUser(id)}
                className="rounded-md p-1.5 text-[#0090DD] transition hover:bg-blue-50"
                aria-label="Edit category"
              >
                <MdEditSquare size={18} />
              </button>
            )}
            {accessList.includes("delete") && (
              <DeleteButton onClick={() => handleDeleteTrigger(id)} />
            )}
          </div>,
        ])
      : [];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-gray-900">Categories</h2>
            <p className="mt-1 text-sm text-gray-500">
              Organize your catalog into groups for easier product management.
            </p>
            <div className="relative mt-3 w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                strokeWidth={2}
              />
              <input
                type="text"
                placeholder="Search categories"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
              />
            </div>
          </div>
          <div className="w-full shrink-0 sm:mt-0 sm:w-auto">
            <PageHeader
              compact
              hasAddButton={accessList.includes("add")}
              newButtonText={translate("Add New Product Category")}
              handleNewButton={() => handleNewUser(null)}
              handleReloadButton={() => {
                setSearchTerm("");
                setQuery((prev) => ({ ...prev, page: 1 }));
              }}
            />
          </div>
        </div>
      </div>

      {accessList.includes("view") ? (
        <DraggableTable
          headers={tableHeaders}
          data={tableData}
          loading={loading}
          fetching={fetching}
          success={success}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          You do not have permission to view categories.
        </div>
      )}
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </div>
  );
}
