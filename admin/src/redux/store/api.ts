import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { getToken } from "../../utils/tokenHandler";
import { BACKEND_BASE_URL } from "../../constants";
import {
  forceLogout,
  isLoginRequest,
  isSessionExpiredApiError,
  isTokenExpired,
} from "@/utils/authSession";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BACKEND_BASE_URL,
  prepareHeaders: (headers) => {
    if (!headers.has("content-type")) {
      headers.set("content-type", "application/json");
    } else {
      headers.delete("content-type");
    }

    const token = getToken("token");
    if (token) {
      headers.set("authorization", `Admin ${token}`);
    }
    return headers;
  },
});

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const url = typeof args === "string" ? args : args.url;
  const token = getToken("token");

  if (token && !isLoginRequest(url) && isTokenExpired(token)) {
    forceLogout({ message: "Session expired. Please log in again." });
    return {
      error: {
        status: 401,
        data: { msg: "Session expired" },
      } as FetchBaseQueryError,
    };
  }

  const result = await rawBaseQuery(args, api, extraOptions);

  if (
    result.error &&
    !isLoginRequest(url) &&
    isSessionExpiredApiError(result.error)
  ) {
    const message =
      (result.error.data as { msg?: string } | undefined)?.msg ||
      "Session expired. Please log in again.";
    forceLogout({ message });
  }

  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: [
    "users",
    "role",
    "media-category",
    "media",
    "department",
    "interview",
    "question",
    "cliparts",
    "seo",
    "social",
    "setting",
    "faq",
    "notification",
    "smtp",
    "product-category",
    "product",
    "product-variant",
    "floor",
    "table",
    "order",
    "account",
    "transfer",
    "supplier",
    "revenue",
    "purchase",
    "purchase-category",
    "kot",
    "transaction",
    "payment-integration",
    "open-item",
    "addon",
    "trash",
  ],
  endpoints: () => ({}),
});
