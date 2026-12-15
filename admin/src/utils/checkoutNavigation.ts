import { ORDER_CHECKOUT_ROUTE, ORDER_LIST_ROUTE } from "@/routes/routeNames";

export type CheckoutNavOptions = {
  orderId?: number | null;
  orders?: number[];
  tableId?: number | null;
  selectedItemIds?: number[];
  discardUnpaidOnClose?: boolean;
  returnTo?: string;
};

export function buildCheckoutUrl(options: CheckoutNavOptions): string {
  const params = new URLSearchParams();

  if (options.orders && options.orders.length > 1) {
    params.set("orders", options.orders.join(","));
  } else if (options.orders?.length === 1) {
    params.set("orderId", String(options.orders[0]));
  } else if (options.orderId != null) {
    params.set("orderId", String(options.orderId));
  }

  if (options.tableId != null && options.tableId !== 0) {
    params.set("tableId", String(options.tableId));
  }

  if (options.selectedItemIds?.length) {
    params.set("items", options.selectedItemIds.join(","));
  }

  if (options.discardUnpaidOnClose) {
    params.set("discard", "1");
  }

  const returnTo = options.returnTo ?? ORDER_LIST_ROUTE;
  params.set("returnTo", returnTo);

  const qs = params.toString();
  return qs ? `${ORDER_CHECKOUT_ROUTE}?${qs}` : ORDER_CHECKOUT_ROUTE;
}

export type ParsedCheckoutParams = {
  orderId: number | null | number[];
  tableId: number | null;
  selectedItemIds?: number[];
  discardUnpaidOnClose: boolean;
  returnTo: string;
};

export function parseCheckoutSearchParams(
  searchParams: URLSearchParams,
): ParsedCheckoutParams {
  const ordersParam = searchParams.get("orders");
  const orderIdParam = searchParams.get("orderId");
  const tableIdParam = searchParams.get("tableId");
  const itemsParam = searchParams.get("items");
  const returnToParam = searchParams.get("returnTo");

  let orderId: number | null | number[] = null;
  if (ordersParam) {
    const ids = ordersParam
      .split(",")
      .map((v) => Number(v.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    orderId = ids.length > 1 ? ids : ids[0] ?? null;
  } else if (orderIdParam) {
    const id = Number(orderIdParam);
    orderId = Number.isFinite(id) && id > 0 ? id : null;
  }

  const tableId =
    tableIdParam != null && tableIdParam !== ""
      ? Number(tableIdParam)
      : null;

  const selectedItemIds = itemsParam
    ? itemsParam
        .split(",")
        .map((v) => Number(v.trim()))
        .filter((n) => Number.isFinite(n) && n > 0)
    : undefined;

  return {
    orderId,
    tableId: Number.isFinite(tableId) ? tableId : null,
    selectedItemIds,
    discardUnpaidOnClose: searchParams.get("discard") === "1",
    returnTo: returnToParam || ORDER_LIST_ROUTE,
  };
}
