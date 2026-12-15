import { api } from "../store/api";

const supplierApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createSupplier: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "POST",
        body,
      }),
      invalidatesTags: (_, __, { url }) => {
        const tag = url.split("/");
        return [{ type: tag[0] }];
      },
    }),

    getListAllSupplier: builder.query({
      query: ({ url }) => url,
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const url =
          typeof queryArgs === "string" ? queryArgs : queryArgs?.url ?? "";
        return `${endpointName}(${url})`;
      },
      forceRefetch: ({ currentArg, previousArg }) => {
        const current =
          typeof currentArg === "string" ? currentArg : currentArg?.url;
        const previous =
          typeof previousArg === "string" ? previousArg : previousArg?.url;
        return current !== previous;
      },
      providesTags: (_, __, args) => {
        const tag =
          typeof args === "string" ? args.split("/") : args.url.split("/");
        return [{ type: tag[0] }];
      },
    }),

    getSupplierById: builder.query({
      query: (id) => `supplier/${id}`,
      providesTags: ["supplier"],
    }),

    updateSupplierById: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_, __, { url }) => {
        const tag = url.split("/");
        return [{ type: tag[0] }];
      },
    }),
    deleteSupplierById: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["supplier"],
    }),
  }),
  overrideExisting: true,
});

export const {
  useCreateSupplierMutation,
  useGetSupplierByIdQuery,
  useGetListAllSupplierQuery,
  useUpdateSupplierByIdMutation,
  useDeleteSupplierByIdMutation,
} = supplierApi;
