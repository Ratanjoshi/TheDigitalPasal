import Input from "@/components/Input";
import TextArea from "@/components/TextArea";
import Button from "@/components/Button";
import PageTitle from "@/components/PageTitle";
import CustomerSearchInput from "@/components/CustomerSearchInput";
import Select from "@/components/Select";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import useTranslation from "@/locale/useTranslation";
import {
  useCreateApiMutation,
  useGetApiQuery,
  useUpdateApiMutation,
} from "@/redux/services/crudApi";
import {
  CUSTOMER_URL,
  REVENUE_URL,
  ACCOUNT_URL,
} from "@/constants/apiUrlConstants";
import { REVENUE_LIST_ROUTE } from "@/routes/routeNames";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { buildQueryString } from "@/utils/generalHelper";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store/store";
import { RevenueSchema } from "./schema";

type RevenueFormType = z.infer<typeof RevenueSchema>;

export default function AddEditRevenue() {
  const translate = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const authUserId = useSelector((state: RootState) => state.auth.id);

  // Customer search state
  const [customerQuery, setCustomerQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<{
    id: number;
    label: string;
  } | null>(null);

  const customerUrl = useMemo(
    () =>
      buildQueryString(`${CUSTOMER_URL}list`, {
        page: 1,
        limit: 5,
        search: {
          isCombo: true,
          phone: customerQuery,
        },
      }),
    [customerQuery],
  );

  const {
    data: customerSearch,
    isSuccess: customerSuccess,
    isLoading: customerDataLoading,
    isError: customerError,
    refetch: customerRefetch,
  } = useGetApiQuery(
    { url: customerUrl },
    { skip: customerQuery.trim().length === 0 || Boolean(selectedCustomer) },
  );

  // Fetch accounts (for accountId selection)
  const accountUrl = useMemo(
    () =>
      buildQueryString(`${ACCOUNT_URL}list`, {
        page: 1,
        limit: 100,
      }),
    [],
  );
  const { data: accountsResp, isSuccess: accountsSuccess } = useGetApiQuery({
    url: accountUrl,
  });

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RevenueFormType>({
    resolver: zodResolver(RevenueSchema),
    defaultValues: {
      amount: "" as any,
      paymentMethod: "cash",
      cash_or_credit: "cash",
    },
  });

  const accountOptions = useMemo(
    () =>
      accountsSuccess && accountsResp?.data?.data
        ? accountsResp.data.data
            .filter((acc: any) => acc.status === "active")
            .map((acc: any) => ({
              label: `${acc.name}${acc.isDefault ? " (Default)" : ""} - ${acc.accountType}`,
              value: acc.id,
            }))
        : [],
    [accountsResp, accountsSuccess],
  );

  const [createRevenue, { isLoading: creating }] = useCreateApiMutation();
  const [updateRevenue, { isLoading: updating }] = useUpdateApiMutation();

  const { data: revenueData, isLoading: revenueLoading } = useGetApiQuery(
    { url: `${REVENUE_URL}${id}` },
    { skip: !isEditMode },
  );

  useEffect(() => {
    if (isEditMode && revenueData?.data) {
      const d = revenueData.data as any;
      reset({
        amount: Number(d.amount) || 0,
        paymentMethod: d.paymentMethod || "cash",
        cash_or_credit: d.cash_or_credit || "cash",
        accountId: d.accountId,
        remarks: d.remarks || "",
      });
      if (d.customer && d.customer.id) {
        const c = d.customer;
        setSelectedCustomer({
          id: c.id,
          label:
            `${c.firstName || ""} ${c.lastName || ""} (${c.mobileNo || c.email || "-"})`.trim(),
        });
      } else if (d.customerId && d.customerName) {
        // Fallback if API returns only IDs and a display name
        setSelectedCustomer({ id: d.customerId, label: d.customerName });
      }
    }
  }, [isEditMode, revenueData, reset]);

  useEffect(() => {
    if (!isEditMode && accountsSuccess && accountsResp?.data?.data?.length) {
      const accounts: any[] = accountsResp.data.data;
      // Prefer default active account
      const defaultActive = accounts.find(
        (a) => a.isDefault && a.status === "active",
      );
      const active = accounts.find((a) => a.status === "active");
      const chosen = defaultActive || active || accounts[0];
      if (chosen?.id) {
        setValue("accountId", Number(chosen.id));
      }
    }
  }, [isEditMode, accountsSuccess, accountsResp, setValue]);

  const handleSuccess = () => navigate(REVENUE_LIST_ROUTE);

  const onSubmit = async (form: RevenueFormType) => {
    const body: any = { ...form, userId: authUserId };
    if (isEditMode) {
      delete body.accountId;
    }
    if (selectedCustomer?.id) body.customerId = selectedCustomer.id;
    try {
      const response = isEditMode
        ? await updateRevenue({ url: `${REVENUE_URL}${id}`, body }).unwrap()
        : await createRevenue({ url: `${REVENUE_URL}`, body }).unwrap();

      handleResponse({ res: response, onSuccess: handleSuccess });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  return (
    <>
      <PageTitle title={isEditMode ? "Edit Revenue" : "Add Revenue"} isBack />
      <div className="mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-300 text-sm">
            Fill in the details below to {isEditMode ? "update" : "record"} a
            revenue entry.
          </p>
        </div>
        {isEditMode && revenueLoading ? (
          <div className="px-6 py-6 text-sm text-slate-500">
            Loading revenue...
          </div>
        ) : (
          <form className="px-6 py-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="input-label flex">Customer</label>
                <CustomerSearchInput
                  className="max-w-md"
                  query={customerQuery}
                  onQueryChange={setCustomerQuery}
                  selectedLabel={selectedCustomer?.label ?? null}
                  onClear={() => setSelectedCustomer(null)}
                  customers={customerSearch?.data?.data ?? []}
                  loading={customerDataLoading}
                  error={
                    customerQuery.trim().length > 0 &&
                    !customerDataLoading &&
                    (customerError ||
                      (customerSuccess &&
                        customerSearch?.data?.data?.length === 0))
                  }
                  onRetry={() => customerRefetch()}
                  onSelect={(customer) => {
                    setSelectedCustomer({
                      id: customer.id,
                      label:
                        `${customer.firstName || ""} ${customer.lastName || ""} (${customer.mobileNo || customer.email || "-"})`.trim(),
                    });
                  }}
                />
              </div>
              <div>
                <Input
                  label="Amount"
                  type="number"
                  step="0.01"
                  placeholder="Enter amount"
                  autoComplete="off"
                  {...register("amount")}
                  error={errors.amount?.message}
                />
              </div>

              <div>
                <Controller
                  name="accountId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Account"
                      placeholder="Select Account"
                      disabled={isEditMode}
                      value={field.value ? String(field.value) : ""}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                      onBlur={field.onBlur}
                      options={accountOptions}
                      error={errors.accountId?.message}
                    />
                  )}
                />
              </div>

              <div className="md:col-span-2 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Payment Details
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Choose how the payment was made and whether it was cash or
                    credit.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Controller
                    name="paymentMethod"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Payment Method"
                        value={field.value || "cash"}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        options={[
                          { label: "Cash", value: "cash" },
                          { label: "Card", value: "card" },
                          { label: "Online", value: "online" },
                        ]}
                        error={errors.paymentMethod?.message}
                      />
                    )}
                  />
                  <Controller
                    name="cash_or_credit"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Cash or Credit"
                        value={field.value || "cash"}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        options={[
                          { label: "Cash", value: "cash" },
                          { label: "Credit", value: "credit" },
                        ]}
                        error={errors.cash_or_credit?.message}
                      />
                    )}
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <TextArea
                  label="Remarks"
                  placeholder="Add any notes (optional)"
                  {...register("remarks")}
                  error={errors.remarks as any}
                />
              </div>
            </div>

            <div className="flex justify-end pt-6 mt-6 border-t border-slate-200 dark:border-slate-700">
              <Button
                type="submit"
                className="submit-button min-w-[6.5rem]"
                disabled={isSubmitting || creating || updating}
              >
                <div className="flex justify-center items-center gap-[0.5rem] text-white">
                  {isEditMode ? translate("Update") : translate("Submit")}
                </div>
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
