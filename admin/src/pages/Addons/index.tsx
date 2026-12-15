import PageHeader from "@/components/PageHeader";
import useTranslation from "@/locale/useTranslation";
import { checkAccess } from "@/utils/accessHelper";
import { useState } from "react";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useNavigate } from "react-router-dom";
import { ADDONS_ADD_ROUTE } from "@/routes/routeNames";
import { CurrencySign } from "@/constants";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import usePagination from "@/hooks/usePagination";
import {
  useDeleteApiMutation,
  useGetApiQuery,
} from "@/redux/services/crudApi";
import { ADDON_URL } from "@/constants/apiUrlConstants";
import { buildQueryString } from "@/utils/generalHelper";
import Loader from "@/components/Loader";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import Table from "@/components/Table";
import { Search } from "lucide-react";

function AddonImage({ path, name }: { path?: string | null; name: string }) {
  const resolved = path ? buildAssetUrl(path) : "";
  const [imageSrc, setImageSrc] = useState(resolved || DishPlaceHolder);

  return (
    <img
      src={imageSrc}
      alt={name}
      className="h-12 w-12 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"
      onError={() => setImageSrc(DishPlaceHolder)}
    />
  );
}

const Addons = () => {
  const translate = useTranslation();
  const navigate = useNavigate();
  const accessList = checkAccess("Addons");

  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });

  const [deleteModelOpen, setDeleteModelOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const url = buildQueryString(`${ADDON_URL}`, {
    page: query.page,
    limit: query.limit,
    search: {
      search: searchTerm,
    },
  });

  const { data, isSuccess, isLoading } = useGetApiQuery({
    url,
  });
  const [deleteApi] = useDeleteApiMutation();

  const handleNewAddon = (id: number | null) => {
    id === null
      ? navigate(ADDONS_ADD_ROUTE)
      : navigate(`${ADDONS_ADD_ROUTE}${id}`);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setDeleteModelOpen(true);
  };

  const handleDelete = async () => {
    try {
      const res = await deleteApi(`${ADDON_URL}${deleteId}`).unwrap();
      handleResponse({
        res,
        onSuccess: () => {},
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setDeleteModelOpen(false);
      setDeleteId(null);
    }
  };

  const pagination = {
    page: data?.data?.total === 0 ? 0 : data?.data?.page,
    limit: data?.data?.limit,
    total: data?.data?.total,
    totalPages: data?.data?.totalPages,
  };

  const headers = [
    "Items",
    "Price",
    (accessList.includes("edit") || accessList.includes("delete")) && "Actions",
  ].filter(Boolean) as string[];

  const tableData =
    isSuccess && data?.data?.data
      ? data?.data?.data.map((item: any) => [
          <div className="flex min-w-[220px] max-w-md items-center gap-3">
            <AddonImage
              path={item.imageUrl || item.mediaArr?.[0]?.imageUrl}
              name={item.name}
            />
            <span className="truncate font-medium text-gray-900">{item.name}</span>
          </div>,
          <span className="font-semibold text-gray-900">
            {CurrencySign} {Number(item.price).toFixed(2)}
          </span>,
          <div
            key={item.id}
            className="flex items-center justify-center gap-2"
          >
            {accessList.includes("edit") && (
              <button
                type="button"
                onClick={() => handleNewAddon(item.id)}
                className="rounded-md p-1.5 text-[#0090DD] transition hover:bg-blue-50"
                aria-label="Edit accessories"
              >
                <MdEditSquare
                  size={18}
                  className="text-[#0090DD]"
                />
              </button>
            )}
            {accessList.includes("delete") && (
              <div>
                <DeleteButton onClick={() => handleDeleteTrigger(item.id)} />
              </div>
            )}
          </div>,
        ])
      : [];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Accessories</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          Manage accessories used with products and orders.
        </p>
        <div className="relative mt-3 w-full sm:hidden">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            strokeWidth={2}
          />
          <input
            type="text"
            placeholder="Search accessories"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              handlePagination({ page: 1, limit: query.limit });
            }}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
          />
        </div>
        <PageHeader
          compact
          hasAddButton={accessList.includes("add")}
          newButtonText={translate("Add New Accessories")}
          handleNewButton={() => handleNewAddon(null)}
          handleReloadButton={() => {
            setSearchTerm("");
            handlePagination({ page: 1, limit: query.limit });
          }}
        >
          <div className="relative hidden min-w-0 max-w-sm flex-1 sm:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Search accessories"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                handlePagination({ page: 1, limit: query.limit });
              }}
              className="h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
          </div>
        </PageHeader>
      </div>
      {isLoading ? (
        <Loader />
      ) : accessList.includes("view") ? (
        <div className="overflow-x-auto">
          <Table
            isSN
            headers={headers}
            data={tableData}
            pagination={pagination}
            handlePagination={handlePagination}
          />
        </div>
      ) : (
        <div>Has no Permission to View Accessories</div>
      )}
      <DeleteConfirmModal
        open={deleteModelOpen}
        onOpenChange={setDeleteModelOpen}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default Addons;
