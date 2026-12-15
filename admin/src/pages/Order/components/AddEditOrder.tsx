import { OrderSchema } from "../schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { ORDER_LIST_ROUTE } from "@/routes/routeNames";
import { useEffect, useMemo, useRef, useState } from "react";
import PageTitle from "@/components/PageTitle";
import { FaSearch } from "react-icons/fa";
import { CurrencySign } from "@/constants";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { playPosBeep, playPosDeleteBeep } from "@/utils/posSounds";
import {
  useGetApiQuery,
  useCreateApiMutation,
  useUpdateApiMutation,
  usePatchApiMutation,
} from "@/redux/services/crudApi";
import { ORDER_URL } from "@/constants/apiUrlConstants";
import { handleError, handleResponse } from "@/utils/responseHandler";
import {
  useCreateOrderMutation,
  useUpdateOrderMutation,
} from "@/redux/services/orders";
import { buildQueryString } from "@/utils/generalHelper";
import {
  filterProductsBySearch,
  PRODUCT_SEARCH_FETCH_LIMIT,
} from "@/utils/productSearch";
import usePagination from "@/hooks/usePagination";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import Drawer from "@/components/Drawer";
import SaleProductPicker, {
  getAvailableStock,
} from "./SaleProductPicker";
import SaleCartPanel, { SaleMobileCheckoutBar } from "./SaleCartPanel";
import { buildCheckoutUrl } from "@/utils/checkoutNavigation";
import useBarcodeScanner from "@/hooks/useBarcodeScanner";
import { getToken } from "@/utils/tokenHandler";
import { BACKEND_BASE_URL } from "@/constants";
import { PRODUCT_URL } from "@/constants/apiUrlConstants";
import Toast from "@/components/Toast";

type OrderFormType = z.infer<typeof OrderSchema>;

interface OrderItem {
  id: string;
  departmentId: number;
  productId: string;
  productVariantId?: number | null;
  productName: string;
  productPrice: number;
  quantity: number;
  specialInstructions?: string;
  status?: string;
  subtotal: number;
  /** True when the catalog product has accessories that can be attached. */
  hasAvailableAddons?: boolean;
  addons?: {
    addonId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
}

interface Props {
  isComponent?: boolean;
  closeModal?: () => void;
}

export default function AddEditOrder({
  isComponent = false,
  closeModal = () => {},
}: Props) {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!orderId;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormType>({
    resolver: zodResolver(OrderSchema),
    defaultValues: {
      saleType: "in_store",
      orderItems: [],
    },
  });

  const [queryStringOptions, setQueryStringOptions] = useState("");

  const { query } = usePagination({
    page: 1,
    limit: 12,
  });

  const isSearching = queryStringOptions.trim().length > 0;

  const url = useMemo(() => {
    return buildQueryString("product/list", {
      page: isSearching ? 1 : query.page,
      limit: isSearching ? PRODUCT_SEARCH_FETCH_LIMIT : query.limit,
      search: {},
    });
  }, [query.page, query.limit, isSearching]);

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [addonDrawerOpen, setAddonDrawerOpen] = useState(false);
  const [activeAddonItem, setActiveAddonItem] = useState<OrderItem | null>(
    null,
  );
  const [isPreparingCheckout, setIsPreparingCheckout] = useState(false);

  const { data: currentOrders, isSuccess: currentOrderIsSuccess } =
    useGetApiQuery(
      {
        url: `${ORDER_URL}${orderId}?itemStatus=pending,preparing,ready,served,cancelled`,
      },
      {
        skip: !orderId,
      },
    );

  useEffect(() => {
    if (currentOrders?.data?.orderItems?.length > 0) {
      setOrderItems(
        currentOrders?.data?.orderItems.map(
          (item): OrderItem => ({
            id: item.id,
            productId: item.product.id,
            productName: item.product.name,
            productPrice: Number(item.product.price),
            quantity: item.quantity,
            subtotal: Number(item.subtotal),
            status: item.status,
            departmentId: item.product.departmentId,

            hasAvailableAddons:
              (Array.isArray(item.product?.addons) &&
                item.product.addons.length > 0) ||
              (Array.isArray(item.addons) && item.addons.length > 0),
            addons: (item.addons || []).map((a: any) => ({
              addonId: a.addonId ?? a.id ?? a.addon?.id,
              name: a.name || a.addon?.name || a.addonName || "",
              price: Number(a.price ?? a.addon?.price ?? 0),
              quantity: a.quantity ?? a.qty ?? 1,
            })),
          }),
        ),
      );
      setValue("saleNote", currentOrders?.data?.saleNote);
    }
  }, [currentOrders, currentOrderIsSuccess, setValue]);

  useEffect(() => {
    const total = orderItems.reduce(
      (sum, item) =>
        item.status === "cancelled" ? sum + 0 : sum + Number(item.subtotal),
      0,
    );
    setTotalAmount(total);

    const formOrderItems = orderItems.map((item) => ({
      quantity: item.quantity,
      departmentId: item.departmentId,
      productPrice: item.productPrice,

      productId: isNaN(Number(item.productId))
        ? undefined
        : Number(item.productId),
      specialInstructions: item.specialInstructions,
      addons: (item.addons || []).map((a) => ({
        addonId: a.addonId,
        quantity: a.quantity,
        specialInstructions: "",
      })),
    }));
    setValue("orderItems", formOrderItems as any);
  }, [orderItems, setValue]);

  const totalQuantity = useMemo(() => {
    return orderItems.reduce((sum, item) => {
      if (item.status === "cancelled") return sum;
      return sum + Number(item.quantity || 0);
    }, 0);
  }, [orderItems]);

  const cartQuantities = useMemo(() => {
    return orderItems.reduce<Record<string, number>>((acc, item) => {
      if (item.status === "cancelled") return acc;
      acc[item.productId] =
        (acc[item.productId] || 0) + Number(item.quantity || 0);
      return acc;
    }, {});
  }, [orderItems]);

  // Fetch products from backend (generic)
  const { data: productData, isLoading: isProductLoading } = useGetApiQuery({
    url,
  });

  const visibleProducts = useMemo(() => {
    const rows = productData?.data?.data ?? [];
    return isSearching
      ? filterProductsBySearch(rows, queryStringOptions)
      : rows;
  }, [productData?.data?.data, isSearching, queryStringOptions]);

  // Stamp which cart lines have catalog accessories available, including
  // edit-mode items whose order payload does not embed product.addons.
  useEffect(() => {
    const rows = productData?.data?.data;
    if (!Array.isArray(rows) || rows.length === 0) return;

    const addonAvailability = new Map<string, boolean>();
    for (const product of rows) {
      addonAvailability.set(
        String(product.id),
        Array.isArray(product.addons) && product.addons.length > 0,
      );
    }

    setOrderItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        if (!addonAvailability.has(String(item.productId))) return item;
        const hasAvailableAddons = addonAvailability.get(
          String(item.productId),
        )!;
        if (item.hasAvailableAddons === hasAvailableAddons) return item;
        changed = true;
        return { ...item, hasAvailableAddons };
      });
      return changed ? next : prev;
    });
  }, [productData?.data?.data]);

  const [patchStatus] = usePatchApiMutation();
  const scanningRef = useRef(false);

  const addProductToOrder = (product: {
    id: string;
    name: string;
    price: number;
    departmentId: number;
    quantity?: number;
    hasVariant?: boolean;
    variants?: { id?: number; quantity?: number }[];
    stockAvailable?: number;
    addons?: unknown[];
    productVariantId?: number | null;
    variantName?: string | null;
  }): boolean => {
    const variantId = product.productVariantId ?? null;
    const available =
      product.stockAvailable != null
        ? product.stockAvailable
        : variantId != null
          ? Math.max(
              0,
              Number(
                product.variants?.find((v) => v.id === variantId)?.quantity ??
                  product.quantity ??
                  0,
              ),
            )
          : getAvailableStock(product);

    if (available <= 0) {
      playPosDeleteBeep();
      Toast(`${product.name} is out of stock`, "error");
      return false;
    }

    const existingItem = orderItems.find(
      (item) =>
        item.productId === String(product.id) &&
        (item.productVariantId ?? null) === variantId &&
        item.status !== "cancelled",
    );
    const alreadyInCart = existingItem?.quantity ?? 0;
    if (alreadyInCart >= available) {
      playPosDeleteBeep();
      Toast(`Only ${available} left for ${product.name}`, "error");
      return false;
    }

    const hasAvailableAddons =
      Array.isArray(product.addons) && product.addons.length > 0;
    const displayName = product.variantName
      ? `${product.name} · ${product.variantName}`
      : product.name;
    if (existingItem) {
      updateOrderItemQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      const newItem: OrderItem = {
        id: `newitem_${Date.now()}_${Math.random()}`,
        productId: String(product.id),
        productVariantId: variantId,
        productName: displayName,
        productPrice: product.price,
        departmentId: Number(product.departmentId),
        quantity: 1,
        subtotal: product.price,
        hasAvailableAddons,
        addons: [],
        specialInstructions: "",
      };
      setOrderItems((prev) => [...prev, newItem]);
    }
    return true;
  };

  const handleBarcodeScan = async (code: string) => {
    const trimmed = code.trim();
    if (!trimmed || scanningRef.current) return;
    scanningRef.current = true;
    try {
      const token = getToken("token");
      const response = await fetch(
        `${BACKEND_BASE_URL}${PRODUCT_URL}barcode/${encodeURIComponent(trimmed)}`,
        {
          headers: {
            Authorization: `Admin ${token}`,
            "content-type": "application/json",
          },
        },
      );
      const json = await response.json();
      if (!response.ok || !json?.success || !json?.data) {
        playPosDeleteBeep();
        Toast(json?.msg || `No product for barcode "${trimmed}"`, "error");
        return;
      }

      const product = json.data;
      const matched = product.matchedVariant;
      if (product.hasVariant && !matched?.id) {
        playPosDeleteBeep();
        Toast(`Scan a size barcode for ${product.name}`, "error");
        return;
      }

      const stockAvailable = matched
        ? Math.max(0, Number(matched.quantity) || 0)
        : getAvailableStock(product);
      if (stockAvailable <= 0) {
        playPosDeleteBeep();
        Toast(
          matched
            ? `${product.name} · ${matched.name} is out of stock`
            : `${product.name} is out of stock`,
          "error",
        );
        return;
      }

      const added = addProductToOrder({
        id: String(product.id),
        name: product.name,
        price: Number(matched?.price ?? product.price ?? 0),
        departmentId: Number(product.departmentId || 0),
        addons: product.addons,
        productVariantId: matched?.id ?? null,
        variantName: matched?.name ?? null,
        stockAvailable,
      });
      if (!added) return;
      playPosBeep();
      Toast(
        matched
          ? `Added ${product.name} · ${matched.name}`
          : `Added ${product.name}`,
        "success",
      );
    } catch (error: any) {
      playPosDeleteBeep();
      Toast(error?.message || "Barcode lookup failed", "error");
    } finally {
      scanningRef.current = false;
    }
  };

  useBarcodeScanner({
    enabled: true,
    onScan: (code) => {
      void handleBarcodeScan(code);
    },
  });

  const calcSubtotal = (item: OrderItem) => {
    const productTotal =
      Number(item.quantity || 0) * Number(item.productPrice || 0);
    const addonsTotal = (item.addons || []).reduce(
      (s, a) => s + Number(a.price || 0) * Number(a.quantity || 0),
      0,
    );
    return productTotal + addonsTotal;
  };

  const updateOrderItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeOrderItem(itemId);
      return;
    }

    setOrderItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity: newQuantity,
              subtotal: calcSubtotal({ ...item, quantity: newQuantity }),
            }
          : item,
      ),
    );
  };

  const removeOrderItem = async (itemId: string) => {
    if (!String(itemId).includes("newitem_")) {
      try {
        const response = await patchStatus({
          url: `${ORDER_URL}items/status`,
          body: { status: "cancelled", orderItemIds: Number(itemId) },
        }).unwrap();
        handleResponse({
          res: response,
          onSuccess: () => {},
        });
      } catch (error) {
        handleError({ error });
      }
    } else {
      setOrderItems((prev) => prev.filter((item) => item.id !== itemId));
    }
  };

  // Create order mutation (generic)
  const [createApi, { isLoading: isOrderSubmitting }] =
    useCreateOrderMutation();
  const [updateOrderApi, { isLoading: isOrderUpdating }] =
    useUpdateOrderMutation();

  const buildOrderPayload = (data: OrderFormType) => {
    const payload = {
      saleType: "in_store" as const,
      saleNote: getValues("saleNote"),
      orderItems: orderItems.map((item: OrderItem) => {
        const base = {
          productId: Number(item.productId),
          productVariantId: item.productVariantId
            ? Number(item.productVariantId)
            : null,
          quantity: item.quantity,
          departmentId: item.departmentId,
        } as any;

        if (String(item.id).includes("newitem_")) {
          return {
            ...base,
            addons: (item.addons || []).map((a) => ({
              addonId: a.addonId,
              quantity: a.quantity,
            })),
          };
        }
        return {
          id: item.id,
          ...base,
          addons: (item.addons || []).map((a) => ({
            addonId: a.addonId,
            quantity: a.quantity,
          })),
        };
      }),
    };
    delete payload.tableId;
    return payload;
  };

  const submitOrder = async (data: OrderFormType) => {
    try {
      const payload = buildOrderPayload(data);
      const response = isEditMode
        ? await updateOrderApi({
            id: orderId,
            body: payload,
          }).unwrap()
        : await createApi({
            body: payload,
          }).unwrap();
      return response;
    } catch (error: any) {
      handleError({ error });
      return null;
    }
  };

  const onSubmit = async (data: OrderFormType) => {
    if (orderItems.length === 0) {
      setError("orderItems", {
        message: "Add at least one product to the sale",
      });
      return;
    }

    setIsPreparingCheckout(true);
    const response = await submitOrder(data);
    setIsPreparingCheckout(false);

    if (!response?.data?.id) return;

    navigate(
      buildCheckoutUrl({
        orderId: Number(response.data.id),
        discardUnpaidOnClose: !isEditMode,
        returnTo: ORDER_LIST_ROUTE,
      }),
    );
  };

  return (
    <div className="w-full max-w-full">
      {!isComponent && (
        <PageTitle
          title={isEditMode ? "Edit Sale" : "Create New Sale"}
          isBack
        />
      )}

      <div className="mt-2 w-full max-w-full overflow-x-hidden pb-28 lg:pb-2">
        <form
          className="grid w-full max-w-full grid-cols-1 items-stretch gap-3 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(22.5rem,26rem)] lg:items-start"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="min-w-0 w-full order-last lg:order-none">
            <SaleProductPicker
            products={visibleProducts}
            isLoading={isProductLoading}
            searchTerm={queryStringOptions}
            onSearchChange={setQueryStringOptions}
            onAddProduct={(product) => {
              const added = addProductToOrder({
                id: String(product.id),
                name: product.name,
                price: Number(product.price || 0),
                departmentId: Number(product.departmentId || 0),
                quantity: product.quantity,
                hasVariant: product.hasVariant,
                variants: product.variants,
                addons: product.addons,
              });
              if (added) playPosBeep();
            }}
            cartQuantities={cartQuantities}
          />
          </div>

          <SaleCartPanel
            className="w-full min-w-0"
            items={orderItems}
            totalAmount={totalAmount}
            totalQuantity={totalQuantity}
            isSubmitting={isSubmitting || isPreparingCheckout}
            isEditMode={isEditMode}
            errorMessage={errors.orderItems?.message}
            onUpdateQuantity={(itemId, qty) => {
              updateOrderItemQuantity(itemId, qty);
              playPosBeep();
            }}
            onRemoveItem={(itemId) => {
              removeOrderItem(itemId);
              playPosDeleteBeep();
            }}
            onAddonClick={(item) => {
              setActiveAddonItem(item as OrderItem);
              setAddonDrawerOpen(true);
            }}
            onCancel={() => navigate(-1)}
          />

          <SaleMobileCheckoutBar
            totalAmount={totalAmount}
            totalQuantity={totalQuantity}
            isSubmitting={isSubmitting || isPreparingCheckout}
            isEditMode={isEditMode}
            disabled={
              orderItems.filter((i) => i.status !== "cancelled").length === 0
            }
            errorMessage={errors.orderItems?.message}
            onCancel={() => navigate(-1)}
          />
        </form>
      </div>

      {/* Addons Drawer */}

      <Drawer
        isOpen={addonDrawerOpen}
        setIsOpen={setAddonDrawerOpen}
        width="w-full lg:w-[40%]"
      >
        <div className="p-4 flex flex-col gap-4">
          <h3 className="text-lg font-semibold">
            {activeAddonItem?.productName} - Addons
          </h3>
          {activeAddonItem ? (
            <AddonPicker
              productId={activeAddonItem.productId}
              selected={(activeAddonItem.addons || []).map((a: any) => ({
                addonId: a.addonId ?? a.id ?? a.addon?.id,
                name: a.name || a.addon?.name || a.addonName || "",
                price: Number(a.price ?? a.addon?.price ?? 0),
                quantity: a.quantity ?? 1,
              }))}
              onCancel={() => setAddonDrawerOpen(false)}
              onSave={(addons) => {
                setOrderItems((prev) =>
                  prev.map((it) =>
                    it.id === activeAddonItem.id
                      ? {
                          ...it,
                          addons,
                          subtotal: calcSubtotal({
                            ...it,
                            addons,
                          }),
                        }
                      : it,
                  ),
                );
                setAddonDrawerOpen(false);
              }}
            />
          ) : (
            <p className="text-sm text-gray-600">No item selected.</p>
          )}
        </div>
      </Drawer>
    </div>
  );
}

function AddonPicker({
  productId,
  selected,
  onCancel,
  onSave,
}: {
  productId: string;
  selected: {
    addonId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  onCancel: () => void;
  onSave: (
    addons: {
      addonId: number;
      name: string;
      price: number;
      quantity: number;
    }[],
  ) => void;
}) {
  const { data, isLoading } = useGetApiQuery(
    { url: `product/${productId}` },
    { skip: !productId },
  );
  const [local, setLocal] = useState<
    { addonId: number; name: string; price: number; quantity: number }[]
  >(selected || []);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    setLocal(selected || []);
  }, [productId, selected]);

  const addons = data?.data?.addons || [];

  const toggle = (addon: any) => {
    setLocal((prev) => {
      const index = prev.findIndex((a) => a.addonId === addon.id);
      if (index > -1) {
        const copy = [...prev];
        copy.splice(index, 1);
        return copy;
      }
      return [
        ...prev,
        {
          addonId: addon.id,
          name: addon.name,
          price: Number(addon.price || 0),
          quantity: 1,
        },
      ];
    });
  };

  const setQty = (addonId: number, qty: number) => {
    setLocal((prev) =>
      prev.map((a) =>
        a.addonId === addonId ? { ...a, quantity: Math.max(1, qty) } : a,
      ),
    );
  };

  const filtered = addons.filter((a: any) =>
    String(a?.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-left">Addons</h3>
          <p className="text-sm text-gray-500">
            Enhance the item with complementary addons
          </p>
        </div>
        <div className="text-sm text-gray-700">
          <span className="font-medium">{(local || []).length}</span>
          <span className="ml-1">selected</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search addons..."
            className="w-full p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primaryColor"
          />
          <FaSearch className="absolute right-3 top-2.5 text-gray-400" />
        </div>
        <button
          type="button"
          className="px-3 py-2 bg-gray-100 rounded-md text-sm"
          onClick={() => setSearchTerm("")}
        >
          Clear
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-6">Loading addons...</div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-600">No addons for this product.</p>
      ) : (
        <div className="grid max-h-[min(40vh,16rem)] grid-cols-1 gap-3 overflow-auto">
          {filtered.map((addon: any) => {
            const selectedAddon = local.find((a) => a.addonId === addon.id);
            return (
              <div
                key={addon.id}
                className={`relative bg-white border rounded-lg p-3 flex gap-3 items-start hover:shadow-md transition-shadow`}
              >
                <div className="w-20 h-16 flex-shrink-0 rounded overflow-hidden bg-gray-100">
                  <img
                    src={
                      addon.imageUrl ? buildAssetUrl(addon.imageUrl) : DishPlaceHolder
                    }
                    alt={addon.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = DishPlaceHolder;
                    }}
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-medium text-sm">{addon.name}</h4>
                    <div className="text-sm font-semibold text-primaryColor tabular-nums whitespace-nowrap">
                      Rs.{" "}
                      {(
                        Number(addon.price || 0) *
                        Number(selectedAddon?.quantity || 1)
                      ).toFixed(2)}
                    </div>
                  </div>
                  {addon.description && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {addon.description}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-end gap-4">
                    <div className="flex items-center gap-2">
                      {selectedAddon ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="px-2 py-1 border rounded"
                            onClick={() =>
                              setQty(
                                addon.id,
                                (selectedAddon.quantity || 1) - 1,
                              )
                            }
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-medium">
                            {selectedAddon.quantity || 1}
                          </span>
                          <button
                            type="button"
                            className="px-2 py-1 border rounded"
                            onClick={() =>
                              setQty(
                                addon.id,
                                (selectedAddon.quantity || 1) + 1,
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggle(addon)}
                        className={`px-3 py-1 rounded-full text-sm border ${selectedAddon ? "bg-primaryColor text-white border-primaryColor" : "bg-white text-gray-700"}`}
                      >
                        {selectedAddon ? "Selected" : "Add"}
                      </button>
                    </div>
                  </div>
                </div>

                {selectedAddon && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-3 border-t">
        <button
          type="button"
          className="px-4 py-2 border rounded"
          onClick={() => setLocal([])}
        >
          Clear All
        </button>
        <button
          type="button"
          className="px-4 py-2 border rounded"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => onSave(local)}
        >
          Save
        </button>
      </div>
    </div>
  );
}
