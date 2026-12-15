import { api } from "../store/api";

const BALANCE_AFFECTING_TYPES = new Set(["expense", "revenue", "purchase", "transaction"]);

const getMutationInvalidationTags = (
  url: string,
  extraTags: Array<string | { type: string }> = [],
) => {
  const type = url.split("/")[0];
  if (type === "trash") return ["trash"];
  const tags: Array<string | { type: string }> = [{ type }, ...extraTags];
  if (BALANCE_AFFECTING_TYPES.has(type)) {
    tags.push("account");
  }
  return tags;
};

const crudApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createApi: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "POST",
        body,
      }),
      invalidatesTags: (_, __, { url }) => getMutationInvalidationTags(url),
    }),

    getApi: builder.query({
      query: ({ url }) => url,
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const url =
          typeof queryArgs === "string" ? queryArgs : queryArgs?.url ?? "";
        return `${endpointName}(${url})`;
      },
      // Do not customize forceRefetch — a URL-only gate prevents manual
      // refetch()/invalidateTags refresh when the list URL is unchanged.
      providesTags: (_, __, args) => {
        const tag =
          typeof args === "string" ? args.split("/") : args.url.split("/");
        return [{ type: tag[0] }];
      },
    }),
    updateApi: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_, __, { url }) => getMutationInvalidationTags(url),
    }),
    patchApi: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_, __, { url }) => getMutationInvalidationTags(url),
    }),
    deleteApi: builder.mutation({
      query: (url) => ({
        url,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, args) =>
        getMutationInvalidationTags(String(args), ["trash"]),
    }),
    bulkDeleteApi: builder.mutation({
      query: ({ url, ids }) => ({
        url,
        method: "DELETE",
        body: { ids },
      }),
      invalidatesTags: (_, __, { url }) =>
        getMutationInvalidationTags(url, ["trash"]),
    }),
  }),
  overrideExisting: true,
});

export const {
  useCreateApiMutation,
  useGetApiQuery,
  useLazyGetApiQuery,
  useUpdateApiMutation,
  useDeleteApiMutation,
  usePatchApiMutation,
  useBulkDeleteApiMutation,
} = crudApi;
