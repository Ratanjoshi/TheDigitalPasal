import PageHeader from "@/components/PageHeader";
import useTranslation from "@/locale/useTranslation";
import { checkAccess } from "@/utils/accessHelper";
import { useState } from "react";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useNavigate } from "react-router-dom";
import { OPEN_ITEM_ADD_ROUTE } from "@/routes/routeNames";
import usePagination from "@/hooks/usePagination";
import {
  useDeleteApiMutation,
  useGetApiQuery,
} from "@/redux/services/crudApi";
import { OPEN_ITEM_URL } from "@/constants/apiUrlConstants";
import { buildQueryString } from "@/utils/generalHelper";
import Loader from "@/components/Loader";
import Table from "@/components/Table";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { Search } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import OpenItemPriceDisplay from "./OpenItemPriceDisplay";
import { buildAssetUrl } from "@/utils/buildAssetUrl";

// remove everything related to product and replace with open item

export default function OpenItem() {
  const translate = useTranslation();
  const navigate = useNavigate();
  const accessList = checkAccess("Open Item");

  // query state
  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const debouncedSearch = useDebounce(searchTerm, 350);

  //   for delete operations
  const [open, setOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const url = buildQueryString(`${OPEN_ITEM_URL}list`, {
    page: query.page,
    limit: query.limit,
    search: debouncedSearch.trim() ? { name: debouncedSearch } : {},
  });

  const {
    data: allOpenItem,
    isSuccess: success,
    isLoading: loading,
  } = useGetApiQuery({ url });
  const [deleteOpenItem] = useDeleteApiMutation();

  const handleNewUser = (id: number | null) => {
    id === null
      ? navigate(OPEN_ITEM_ADD_ROUTE)
      : navigate(`${OPEN_ITEM_ADD_ROUTE}${id}`);
  };

  const handleReload = () => {
    setSearchTerm("");
    handlePagination({ page: 1, limit: query.limit });
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteOpenItem(
        `${OPEN_ITEM_URL}${deleteId}`,
      ).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {},
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpen(false);
    }
  };

  const pagination = {
    page: allOpenItem?.data?.total === 0 ? 0 : allOpenItem?.data?.page,
    limit: allOpenItem?.data?.limit,
    total: allOpenItem?.data?.total,
    totalPages: allOpenItem?.data?.totalPages,
  };

  const tableHeaders = [
    "Item",
    "Pricing",
    (accessList.includes("edit") || accessList.includes("delete")) && "Actions",
  ];

  const tableData =
    success && allOpenItem?.data?.data
      ? allOpenItem?.data?.data.map(
          ({ id, name, price, originalPrice, mediaArr }) => [
          <div className="flex min-w-[220px] max-w-md items-center gap-3">
            <img
              src={
                mediaArr?.[0]?.imageUrl
                  ? buildAssetUrl(mediaArr[0].imageUrl)
                  : DishPlaceHolder
              }
              alt={name || "Custom sale item"}
              className="h-12 w-12 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"
              onError={(e) => {
                e.currentTarget.src = DishPlaceHolder;
              }}
            />
            <span className="truncate font-medium text-gray-900">{name}</span>
          </div>,
          <OpenItemPriceDisplay
            originalPrice={originalPrice}
            salePrice={price}
          />,
          <div
            key={id}
            className="flex items-center justify-center gap-2"
          >
            {accessList.includes("edit") && (
              <button
                type="button"
                onClick={() => handleNewUser(id)}
                className="rounded-md p-1.5 text-[#0090DD] transition hover:bg-blue-50"
                aria-label="Edit open item"
              >
                <MdEditSquare
                  size={18}
                  className="text-[#0090DD]"
                />
              </button>
            )}
            {accessList.includes("delete") && (
              <div>
                <DeleteButton onClick={() => handleDeleteTrigger(id)} />
              </div>
            )}
          </div>,
        ])
      : [];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Custom Sale</h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage open items used for custom/non-catalog sales.
        </p>
        <PageHeader
          compact
          hasAddButton={accessList.includes("add")}
          newButtonText={translate("Add New Open Item")}
          handleNewButton={() => handleNewUser(null)}
          handleReloadButton={handleReload}
        >
          <div className="relative w-full min-w-0 max-w-sm flex-1 sm:min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Search custom sale items"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                handlePagination({ page: 1, limit: query.limit });
              }}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
          </div>
        </PageHeader>
      </div>
      {!success ? (
        <Loader />
      ) : accessList.includes("view") ? (
        <Table
          isSN
          headers={tableHeaders}
          data={tableData}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      ) : (
        <div>Has no Permission to View SEO</div>
      )}
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </div>
  );
}
