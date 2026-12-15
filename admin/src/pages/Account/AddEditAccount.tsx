import React, { useEffect, useMemo, useState } from "react";
import PageTitle from "@/components/PageTitle";
import Input from "@/components/Input";
import TextArea from "@/components/TextArea";
import Button from "@/components/Button";
import { Controller, useForm } from "react-hook-form";
import useTranslation from "@/locale/useTranslation";
import { useParams, useNavigate } from "react-router-dom";
import MediaComponent from "@/components/MediaComponent";
import { ImageInputUI } from "@/components/ImageComponent";
import { useAppSelector } from "@/redux/store/hooks";
import Toast from "@/components/Toast";
import { BANK_LIST_ROUTE } from "@/routes/routeNames";
import { AccountSchema } from "./schema";
import {
  useCreateApiMutation,
  useGetApiQuery,
  useUpdateApiMutation,
} from "@/redux/services/crudApi";
import { ACCOUNT_URL } from "@/constants/apiUrlConstants";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import NepalPayIntegrationModal from "./NepalPayIntegrationModal";
import {
  PaymentIntegration,
  PaymentIntegrationInput,
  useCreatePaymentIntegrationMutation,
  useGetPaymentIntegrationsQuery,
  useUpdatePaymentIntegrationMutation,
} from "@/redux/services/paymentIntegration";

type AccountFromType = z.infer<typeof AccountSchema>;

const fieldClass = "w-full md:w-1/2";

function PillToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`px-5 py-2 text-sm font-medium rounded-md border transition-colors ${
            value === opt.value
              ? "bg-primaryColor text-white border-primaryColor"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
          }`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

const AddEditAccount: React.FC = () => {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [dynamicModalOpen, setDynamicModalOpen] = useState(false);
  const [dynamicQrDraft, setDynamicQrDraft] =
    useState<PaymentIntegrationInput | null>(null);

  const selectedImage = useAppSelector((state) => state.media.selectedImage) as
    | string
    | "";

  const translate = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    setError,
  } = useForm<AccountFromType>({
    resolver: zodResolver(AccountSchema),
    defaultValues: {
      accountName: "",
      accountType: "cash",
      status: "active",
      openingBalance: "" as any,
      description: "",
      isPrimaryBank: false,
      qrType: "static",
    } as AccountFromType,
  });

  const [createAccount] = useCreateApiMutation();
  const [updateAccount] = useUpdateApiMutation();
  const [createIntegration] = useCreatePaymentIntegrationMutation();
  const [updateIntegration] = useUpdatePaymentIntegrationMutation();

  const accountGetUrl = isEditMode ? `${ACCOUNT_URL}${id}` : undefined;
  const { data: accountResp, isFetching: isFetchingAccount } = useGetApiQuery(
    accountGetUrl ? { url: accountGetUrl } : ({} as any),
  );

  const { data: integrationsResp } = useGetPaymentIntegrationsQuery();

  const existingIntegration = useMemo<PaymentIntegration | null>(() => {
    if (!isEditMode || !id) return null;
    const integrations: PaymentIntegration[] = integrationsResp?.data || [];
    return (
      integrations.find((item) => item.accountId === Number(id)) ?? null
    );
  }, [integrationsResp, id, isEditMode]);

  const isDynamicConfigured = Boolean(dynamicQrDraft || existingIntegration);

  const onSubmit = async (form: AccountFromType) => {
    if (
      form.accountType === "bank" &&
      form.qrType === "dynamic" &&
      !isDynamicConfigured
    ) {
      Toast("Setup NepalPay first.", "warning");
      setDynamicModalOpen(true);
      return;
    }

    const integrationPayload =
      form.accountType === "bank" && form.qrType === "dynamic"
        ? dynamicQrDraft
        : null;

    const payload: any = {
      accountType: form.accountType,
      openingBalance: Number(form.openingBalance) || 0,
      description: form.description || "",
      name: form.accountName,
    };

    if (form.accountType === "bank") {
      payload.isDefault = Boolean(form.isPrimaryBank);
      payload.bankAccountNumber = form.bankAccountNumber;
      if (form.qrType === "static" && form.staticQrUrl) {
        payload.staticQrUrl = form.staticQrUrl;
      }
    } else if (form.accountType === "cash") {
      payload.isDefault = Boolean(form.isPrimaryBank);
    } else if (form.accountType === "wallet") {
      payload.walletId = form.walletId;
      payload.staticQrUrl = form.staticQrUrl;
    }

    try {
      setIsSaving(true);
      let res;
      let accountId = id ? Number(id) : null;

      if (isEditMode) {
        payload.status = (form.status || "active").toLowerCase();
        res = await updateAccount({
          url: `${ACCOUNT_URL}${id}`,
          body: payload,
        }).unwrap();
      } else {
        res = await createAccount({ url: ACCOUNT_URL, body: payload }).unwrap();
        accountId = res?.data?.account?.id ?? res?.data?.id ?? null;
      }

      if (
        form.accountType === "bank" &&
        form.qrType === "dynamic" &&
        integrationPayload &&
        accountId
      ) {
        const body = { ...integrationPayload, accountId };
        if (existingIntegration) {
          await updateIntegration({
            id: existingIntegration.id,
            body,
          }).unwrap();
        } else {
          await createIntegration(body).unwrap();
        }
      }

      handleResponse({ res, onSuccess: () => navigate(BANK_LIST_ROUTE) });
    } catch (error) {
      handleError({ error, setError });
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!isEditMode) return;
    const row = accountResp?.data;
    if (!row) return;

    reset({
      accountName: row?.name || "",
      accountType: row?.accountType || "cash",
      openingBalance: Number(row?.openingBalance) || undefined,
      description: row?.description || "",
      bankAccountNumber: row?.bankAccount?.bankAccountNumber || "",
      walletAccountName: row?.accountType === "wallet" ? row?.name || "" : "",
      walletId: row?.walletAccount?.walletId || "",
      staticQrUrl:
        row?.bankAccount?.staticQrUrl || row?.walletAccount?.staticQrUrl || "",
      status: row?.status || "active",
      isPrimaryBank: Boolean(row?.isDefault),
      qrType: existingIntegration ? "dynamic" : "static",
    });
    setDynamicQrDraft(null);
  }, [isEditMode, accountResp, existingIntegration, reset]);

  const accountType = watch("accountType");
  const qrType = watch("qrType");

  useEffect(() => {
    if (accountType === "cash") {
      setValue("bankAccountNumber", undefined);
      setValue("walletAccountName", undefined);
      setValue("walletId", undefined);
      setValue("staticQrUrl", undefined as unknown as string, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
      setValue("qrType", "static");
      setDynamicQrDraft(null);
    }
    if (accountType === "bank") {
      setValue("walletAccountName", undefined);
      setValue("walletId", undefined);
    }
    if (accountType === "wallet") {
      setValue("bankAccountNumber", undefined);
      setValue("isPrimaryBank", false);
      setValue("qrType", "static");
      setDynamicQrDraft(null);
    }
  }, [accountType, setValue]);

  useEffect(() => {
    if (qrType === "static") {
      setDynamicQrDraft(null);
    } else {
      setValue("staticQrUrl", undefined as unknown as string, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
  }, [qrType, setValue]);

  const renderQrUpload = () => (
    <div className={`flex flex-col ${fieldClass}`}>
      <label className="text-sm text-gray-700 mb-1">
        Static QR <span className="text-red-500">*</span>
      </label>
      <MediaComponent
        title={<ImageInputUI image={watch("staticQrUrl")} />}
        handleConfirmImage={() => {
          if (typeof selectedImage === "string") {
            setValue("staticQrUrl", selectedImage, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            });
          }
          setMediaOpen(false);
        }}
        isMultiSelect={false}
        open={mediaOpen}
        setOpen={setMediaOpen}
        acceptFiles="image/*"
      />
      <input type="hidden" {...register("staticQrUrl")} />
      {(errors as any)?.staticQrUrl && (
        <p className="text-red-500 text-xs mt-1">
          {(errors as any)?.staticQrUrl?.message as string}
        </p>
      )}
    </div>
  );

  return (
    <>
      <PageTitle title={isEditMode ? "Edit Account" : "Add Account"} isBack />

      {isEditMode && isFetchingAccount ? (
        <div className="flex items-center justify-center p-6">Loading...</div>
      ) : (
        <form
          className="form-container grid grid-cols-1 gap-4 mt-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <Input
            label="Account Name"
            placeholder="Enter account name"
            className={fieldClass}
            {...register("accountName")}
            error={errors?.accountName?.message as string}
            isRequired
          />

          {!isEditMode && (
            <div className={fieldClass}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Account Type
              </label>
              <Controller
                name="accountType"
                control={control}
                render={({ field }) => (
                  <PillToggle
                    value={field.value}
                    options={[
                      { label: "Cash", value: "cash" },
                      { label: "Bank", value: "bank" },
                      { label: "Wallet", value: "wallet" },
                    ]}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          )}

          {(accountType === "cash" || accountType === "bank") && (
            <div className={fieldClass}>
              <Controller
                name="isPrimaryBank"
                control={control}
                render={({ field }) => (
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={Boolean(field.value)}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    {accountType === "cash"
                      ? "Show this cash account in checkout payment options"
                      : "Show this bank in checkout payment options"}
                  </label>
                )}
              />
            </div>
          )}

          {accountType === "bank" && (
            <>
              <Input
                label="Account Number"
                placeholder="Enter bank account number"
                className={fieldClass}
                {...register("bankAccountNumber")}
                error={errors?.bankAccountNumber?.message as string}
                isRequired
              />

              <div className={fieldClass}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Type
                </label>
                <Controller
                  name="qrType"
                  control={control}
                  render={({ field }) => (
                    <PillToggle
                      value={field.value}
                      options={[
                        { label: "Static", value: "static" },
                        { label: "Dynamic", value: "dynamic" },
                      ]}
                      onChange={(v) => {
                        field.onChange(v);
                        if (v === "dynamic" && !isDynamicConfigured) {
                          setDynamicModalOpen(true);
                        }
                      }}
                    />
                  )}
                />
              </div>

              {qrType === "static" && renderQrUpload()}

              {qrType === "dynamic" && (
                <div className={`flex items-center gap-3 ${fieldClass}`}>
                  <button
                    type="button"
                    onClick={() => setDynamicModalOpen(true)}
                    className="px-4 py-2 text-sm rounded-md border border-primaryColor text-primaryColor hover:bg-primaryColor/5"
                  >
                    {isDynamicConfigured ? "Edit NepalPay Dynamic" : "Setup NepalPay Dynamic"}
                  </button>
                  {isDynamicConfigured && (
                    <span className="text-sm text-green-600">Dynamic ready</span>
                  )}
                </div>
              )}
            </>
          )}

          {accountType === "wallet" && (
            <>
              <Input
                label="Wallet Name"
                placeholder="Enter wallet name"
                className={fieldClass}
                {...register("walletAccountName")}
                error={errors?.walletAccountName?.message as string}
                isRequired
              />
              <Input
                label="Wallet ID"
                placeholder="Enter wallet ID"
                className={fieldClass}
                {...register("walletId")}
                error={errors?.walletId?.message as string}
                isRequired
              />
              {renderQrUpload()}
            </>
          )}

          <div className={fieldClass}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      checked={field.value === "active"}
                      onChange={() => field.onChange("active")}
                    />
                    Active
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      checked={field.value === "inactive"}
                      onChange={() => field.onChange("inactive")}
                    />
                    Inactive
                  </label>
                </div>
              )}
            />
          </div>

          <Input
            label="Opening Balance"
            type="number"
            step={0.01}
            placeholder="Enter opening balance"
            className={fieldClass}
            {...register("openingBalance")}
            error={errors?.openingBalance?.message as string}
          />

          <TextArea
            label="Description"
            placeholder="Optional"
            className={fieldClass}
            rows={3}
            {...register("description")}
            error={errors?.description?.message as string}
          />

          <div className="flex gap-3">
            <Button type="submit" className="submit-button w-28" disabled={isSaving}>
              <span className="text-white">
                {isEditMode ? translate("Update") : translate("Submit")}
              </span>
            </Button>
            <Button
              type="button"
              className="w-28 bg-gray-500"
              onClick={() => {
                reset();
                setDynamicQrDraft(null);
              }}
            >
              <span className="text-white">{translate("Reset")}</span>
            </Button>
          </div>
        </form>
      )}

      <NepalPayIntegrationModal
        isOpen={dynamicModalOpen}
        onClose={() => setDynamicModalOpen(false)}
        draftMode
        hideAccountSelect
        accountId={id}
        initialDraft={dynamicQrDraft}
        editing={existingIntegration}
        onSaveDraft={(payload) => {
          setDynamicQrDraft(payload);
          Toast("NepalPay saved.", "success");
        }}
      />
    </>
  );
};

export default AddEditAccount;
