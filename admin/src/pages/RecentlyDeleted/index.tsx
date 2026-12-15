import { useMemo, useState } from "react";
import { format } from "date-fns";
import { RotateCcw } from "lucide-react";
import { IoReload } from "react-icons/io5";
import Table from "@/components/Table";
import Loader from "@/components/Loader";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import usePagination from "@/hooks/usePagination";
import { TRASH_URL } from "@/constants/apiUrlConstants";
import {
  useGetApiQuery,
  useLazyGetApiQuery,
  useDeleteApiMutation,
  useCreateApiMutation,
} from "@/redux/services/crudApi";
import { handleError, handleResponse } from "@/utils/responseHandler";
import Select from "@/components/Select";
import { buildQueryString } from "@/utils/generalHelper";
import { useAppDispatch } from "@/redux/store/hooks";
import { api } from "@/redux/store/api";

type TrashItem = {
  id: number;
  resourceType: string;
  resourceLabel?: string;
  resourceId: number;
  displayName: string;
  deletedByName?: string | null;
  createdAt: string;
  expiresAt?: string | null;
};

const FILTER_OPTIONS = [
  { value: "", label: "All types" },
  { value: "product", label: "Product" },
  { value: "product_category", label: "Categories" },
  { value: "customer", label: "Customer" },
  { value: "supplier", label: "Supplier" },
  { value: "addon", label: "Accessories" },
  { value: "revenue", label: "Revenue" },
  { value: "purchase", label: "Purchase" },
  { value: "expense", label: "Expense" },
  { value: "expense_category", label: "Expense Category" },
  { value: "purchase_category", label: "Purchase Category" },
  { value: "media_category", label: "Media Folder" },
  { value: "user", label: "User" },
  { value: "role", label: "Role" },
];

const TYPE_LABELS: Record<string, string> = {
  product: "Product",
  product_category: "Categories",
  customer: "Customer",
  supplier: "Supplier",
  addon: "Accessories",
  revenue: "Revenue",
  purchase: "Purchase",
  expense: "Expense",
  expense_category: "Expense Category",
  purchase_category: "Purchase Category",
  media_category: "Media Folder",
  user: "User",
  role: "Role",
};

const formatResourceType = (item: TrashItem) =>
  TYPE_LABELS[item.resourceType] ||
  item.resourceLabel ||
  item.resourceType;

export default function RecentlyDeleted() {
  const dispatch = useAppDispatch();
  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });
  const [resourceType, setResourceType] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isRotating, setIsRotating] = useState(false);

  const url = useMemo(
    () =>
      buildQueryString(`${TRASH_URL}list`, {
        page: query.page,
        limit: query.limit,
        search: resourceType ? { resourceType } : {},
      }),
    [query.page, query.limit, resourceType],
  );

  const { data, isLoading, isFetching, isError } = useGetApiQuery(
    { url },
    { refetchOnMountOrArgChange: true },
  );
  const [triggerList] = useLazyGetApiQuery();
  const [restoreItem] = useCreateApiMutation();
  const [deleteItem] = useDeleteApiMutation();

  const rows: TrashItem[] = data?.data?.data || [];
  const pagination = {
    page: data?.data?.page ?? query.page,
    limit: data?.data?.limit ?? query.limit,
    total: data?.data?.total ?? 0,
    totalPages: data?.data?.totalPages ?? 1,
  };

  const handleFilterChange = (next: string | number) => {
    setResourceType(String(next ?? ""));
    handlePagination({ page: 1, limit: query.limit });
  };

  const handleReload = async () => {
    setIsRotating(true);
    setResourceType("");
    handlePagination({ page: 1, limit: query.limit });

    const resetUrl = buildQueryString(`${TRASH_URL}list`, {
      page: 1,
      limit: query.limit,
      search: {},
    });

    try {
      await triggerList({ url: resetUrl }, false).unwrap();
    } catch {
      dispatch(api.util.invalidateTags(["trash"]));
    } finally {
      window.setTimeout(() => setIsRotating(false), 1000);
    }
  };

  const handleRestore = async (id: number) => {
    setBusyId(id);
    try {
      const res = await restoreItem({
        url: `${TRASH_URL}restore/${id}`,
        body: {},
      }).unwrap();
      handleResponse({
        res,
        successMessage: "Restored successfully",
        onSuccess: () => {
          dispatch(api.util.invalidateTags(["trash"]));
        },
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const handlePermanentDelete = async () => {
    if (deleteId == null) return;
    setBusyId(deleteId);
    try {
      const res = await deleteItem(`${TRASH_URL}${deleteId}`).unwrap();
      handleResponse({
        res,
        successMessage: "Permanently deleted",
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
          dispatch(api.util.invalidateTags(["trash"]));
        },
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setBusyId(null);
    }
  };

  const tableData = rows.map((item) => [
    formatResourceType(item),
    item.displayName,
    item.createdAt
      ? format(new Date(item.createdAt), "yyyy-MM-dd HH:mm")
      : "—",
    item.expiresAt ? format(new Date(item.expiresAt), "yyyy-MM-dd") : "—",
    item.deletedByName || "—",
    <div key={item.id} className="flex items-center justify-center gap-2">
      <button
        type="button"
        title="Restore"
        disabled={busyId === item.id}
        onClick={() => handleRestore(item.id)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
      >
        <RotateCcw size={15} />
      </button>
      <DeleteButton onClick={() => handleDeleteTrigger(item.id)} />
    </div>,
  ]);

  if (isLoading) return <Loader />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-800">
            Recently Deleted
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Recover products, categories, and other records deleted by mistake.
            Items are kept for 30 days, then permanently removed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-[200px]">
            <Select
              value={resourceType}
              options={FILTER_OPTIONS}
              onValueChange={handleFilterChange}
              placeholder="Filter by type"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              void handleReload();
            }}
            disabled={isFetching && isRotating}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <span
              className={`inline-flex shrink-0 items-center justify-center ${
                isRotating ? "rotate-animation" : ""
              }`}
            >
              <IoReload size={16} aria-hidden="true" />
            </span>
            Reload
          </button>
        </div>
      </div>

      {isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          Could not load recently deleted items. Try Reload.
        </div>
      ) : null}

      <Table
        headers={[
          "Type",
          "Name",
          "Deleted at",
          "Expires",
          "Deleted by",
          "Actions",
        ]}
        data={tableData}
        pagination={pagination}
        isSN
        handlePagination={handlePagination}
      />

      <DeleteConfirmModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handlePermanentDelete}
        isLoading={busyId != null && busyId === deleteId}
        title="Permanently delete this record?"
        description="This cannot be undone. The record will be removed forever and cannot be restored."
        confirmLabel="Delete permanently"
      />
    </div>
  );
}
