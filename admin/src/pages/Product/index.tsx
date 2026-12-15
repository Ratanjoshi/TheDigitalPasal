import PageHeader from "@/components/PageHeader";
import useTranslation from "@/locale/useTranslation";
import { checkAccess } from "@/utils/accessHelper";
import { useState, useMemo, useEffect } from "react";
import { MdEditSquare } from "react-icons/md";
import { Eye } from "lucide-react";
import ProductDetailDrawer from "./ProductDetailDrawer";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useNavigate } from "react-router-dom";
import { PRODUCT_ADD_ROUTE } from "@/routes/routeNames";
import { useDeleteProductByIdMutation } from "@/redux/services/product";
import { CurrencySign } from "@/constants";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import usePagination from "@/hooks/usePagination";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { PRODUCT_URL } from "@/constants/apiUrlConstants";
import { buildQueryString } from "@/utils/generalHelper";
import DraggableTable from "@/components/Table/dragableTable";
import Loader from "@/components/Loader";
import { useListAllProductCategoryQuery } from "@/redux/services/productCategory";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { Search } from "lucide-react";
import { FilterSelect } from "@/components/Select/FilterSelect";
import useDebounce from "@/hooks/useDebounce";
import {
  filterProductsBySearch,
  paginateItems,
  PRODUCT_SEARCH_FETCH_LIMIT,
} from "@/utils/productSearch";

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [imageSrc, setImageSrc] = useState(src);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className="h-12 w-12 shrink-0 rounded-lg border border-gray-200 object-cover bg-gray-50"
      onError={() => setImageSrc(DishPlaceHolder)}
    />
  );
}

export default function Product() {
  const translate = useTranslation();
  const navigate = useNavigate();
  const accessList = checkAccess("Product");

  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });

  const [open, setOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [detailOpen, setDetailOpen] = useState<boolean>(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const [productSearchTerm, setProductSearchTerm] = useState("");
  const debouncedSearch = useDebounce(productSearchTerm, 350);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  useEffect(() => {
    handlePagination({ page: 1, limit: query.limit });
  }, [debouncedSearch, selectedCategory]);

  const { data: categoriesData } = useListAllProductCategoryQuery({
    page: 1,
    limit: 100,
  });

  const categoryOptions = useMemo(() => {
    const list = categoriesData?.data?.data || [];
    const opts = list.map((c: { id: number; name: string }) => ({
      label: c.name,
      value: String(c.id),
    }));
    return [{ label: translate("All Categories"), value: "" }, ...opts];
  }, [categoriesData, translate]);

  const isSearching = debouncedSearch.trim().length > 0;

  const url = buildQueryString(`${PRODUCT_URL}list`, {
    page: isSearching ? 1 : query.page,
    limit: isSearching ? PRODUCT_SEARCH_FETCH_LIMIT : query.limit,
    search: {
      category: selectedCategory,
    },
  });

  const {
    data: allProduct,
    isSuccess: success,
    isLoading: loading,
    isFetching: fetching,
    isError,
  } = useGetApiQuery({ url });
  const [deleteProduct] = useDeleteProductByIdMutation();

  const handleNewUser = (id: number | null) => {
    id === null
      ? navigate(PRODUCT_ADD_ROUTE)
      : navigate(`${PRODUCT_ADD_ROUTE}${id}`);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleViewDetail = (id: number) => {
    setDetailId(id);
    setDetailOpen(true);
  };

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    (categoriesData?.data?.data || []).forEach((c: { id: number; name: string }) => {
      map[String(c.id)] = c.name;
    });
    return map;
  }, [categoriesData]);

  const handleDelete = async () => {
    try {
      const response = await deleteProduct(deleteId).unwrap();
      handleResponse({ res: response, onSuccess: () => {} });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpen(false);
    }
  };

  const catalogProducts = allProduct?.data?.data ?? [];
  const filteredProducts = useMemo(
    () => filterProductsBySearch(catalogProducts, debouncedSearch),
    [allProduct?.data?.data, debouncedSearch],
  );
  const visibleProducts = useMemo(
    () =>
      isSearching
        ? paginateItems(filteredProducts, query.page, query.limit)
        : filteredProducts,
    [filteredProducts, isSearching, query.page, query.limit],
  );

  const pagination = isSearching
    ? {
        page: filteredProducts.length === 0 ? 0 : query.page,
        limit: query.limit,
        total: filteredProducts.length,
        totalPages:
          filteredProducts.length === 0
            ? 0
            : Math.ceil(filteredProducts.length / query.limit),
      }
    : {
        page: allProduct?.data?.total === 0 ? 0 : allProduct?.data?.page,
        limit: allProduct?.data?.limit,
        total: allProduct?.data?.total,
        totalPages: allProduct?.data?.totalPages,
      };

  const tableHeaders = [
    "Product Code",
    "Product Name",
    "Price",
    (accessList.includes("view") ||
      accessList.includes("edit") ||
      accessList.includes("delete")) &&
      "Actions",
  ].filter(Boolean) as string[];

  const tableData =
    success && visibleProducts.length > 0
      ? visibleProducts.map((item: any) => {
          const imageUrl = item.mediaArr?.[0]?.imageUrl
            ? buildAssetUrl(item.mediaArr[0].imageUrl)
            : DishPlaceHolder;
          const accessoryCount =
            (item.addons?.length || 0) + (item.addonIds?.length || 0);

          return [
            item.id,
            <span className="font-mono text-xs font-medium text-gray-500">
              {item.productCode || "—"}
            </span>,
            <div className="flex min-w-[220px] max-w-md items-center gap-3">
              <ProductImage src={imageUrl} alt={item.name} />
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-900">{item.name}</p>
                {accessoryCount > 0 ? (
                  <p className="mt-0.5 text-xs text-gray-500">
                    {accessoryCount} accessories
                  </p>
                ) : null}
              </div>
            </div>,
            <span className="font-semibold text-gray-900">
              {CurrencySign} {Number(item.price).toFixed(2)}
            </span>,
            <div className="inline-flex items-center justify-center gap-2">
              {accessList.includes("view") && (
                <button
                  type="button"
                  onClick={() => handleViewDetail(item.id)}
                  className="rounded-md p-1.5 text-primaryColor transition hover:bg-primaryColor/10"
                  aria-label="View product detail"
                >
                  <Eye size={18} />
                </button>
              )}
              {accessList.includes("edit") && (
                <button
                  type="button"
                  onClick={() => handleNewUser(item.id)}
                  className="rounded-md p-1.5 text-[#0090DD] transition hover:bg-blue-50"
                  aria-label="Edit product"
                >
                  <MdEditSquare size={18} />
                </button>
              )}
              {accessList.includes("delete") && (
                <DeleteButton onClick={() => handleDeleteTrigger(item.id)} />
              )}
            </div>,
          ];
        })
      : [];

  const isInitialLoad = loading && !allProduct;
  const showLoadError = isError && !fetching && !allProduct;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Products</h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage your catalog products, pricing, and category assignments.
        </p>
        <PageHeader
          compact
          hasAddButton={accessList.includes("add")}
          newButtonText="Add Product"
          handleNewButton={() => handleNewUser(null)}
          handleReloadButton={() => {
            setProductSearchTerm("");
            setSelectedCategory("");
            handlePagination({ page: 1, limit: query.limit });
          }}
        >
          <div className="relative w-full min-w-0 sm:min-w-[220px] sm:max-w-xs sm:flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Search by name or product code"
              value={productSearchTerm}
              onChange={(e) => setProductSearchTerm(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
          </div>
          <FilterSelect
            label="Category"
            value={selectedCategory}
            options={categoryOptions}
            triggerClassName="h-10 w-full min-w-0 sm:w-auto sm:min-w-[180px]"
            handleChange={(value) => {
              setSelectedCategory(String(value));
              handlePagination({ page: 1, limit: query.limit });
            }}
          />
        </PageHeader>
      </div>

      {isInitialLoad ? (
        <Loader />
      ) : showLoadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          Could not load products. Check your connection and try again.
        </div>
      ) : success && accessList.includes("view") ? (
        <DraggableTable
          headers={tableHeaders}
          data={tableData}
          success={success}
          loading={loading}
          fetching={fetching}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          You do not have permission to view products.
        </div>
      )}
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
      <ProductDetailDrawer
        productId={detailId}
        isOpen={detailOpen}
        setIsOpen={setDetailOpen}
        categoryName={
          detailId
            ? categoryNameById[
                String(
                  catalogProducts.find((p: any) => p.id === detailId)
                    ?.productCategoryId,
                )
              ]
            : undefined
        }
      />
    </div>
  );
}
