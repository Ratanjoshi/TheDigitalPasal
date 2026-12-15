/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from "react";

import { z } from "zod";
import Input from "@/components/Input";

import { useForm } from "react-hook-form";
import { SupplierSchema } from "./schema";

import PageTitle from "@/components/PageTitle";
import useTranslation from "@/locale/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import { SUPPLIER_LIST_ROUTE } from "@/routes/routeNames";
import { useNavigate, useParams } from "react-router-dom";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { convertEmptyStringsToNull } from "@/utils/validationHelper";
import {
  Building2,
  IdCard,
  MapPin,
  Phone,
  UserRound,
  Mail,
} from "lucide-react";

import {
  useCreateSupplierMutation,
  useGetSupplierByIdQuery,
  useUpdateSupplierByIdMutation,
} from "@/redux/services/supplier";
import { SUPPLIER_URL } from "@/constants/apiUrlConstants";

type SupplierFormType = z.infer<typeof SupplierSchema>;

interface Props {
  isComponent?: boolean;
  closeModal?: () => void;
}

function FieldLabel({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
      <Icon className="h-4 w-4 text-gray-400" />
      {children}
    </label>
  );
}

export default function AddEditSupplier({
  isComponent = false,
  closeModal = () => {},
}: Props) {
  const translate = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormType>({
    resolver: zodResolver(SupplierSchema),
    mode: "onChange",
  });

  const [createSupplier, { isLoading: creatingSupplier }] =
    useCreateSupplierMutation();
  const [updateSupplier, { isLoading: updatingSupplier }] =
    useUpdateSupplierByIdMutation();

  const { data: supplierData } = useGetSupplierByIdQuery(id!, {
    skip: !isEditMode,
  });

  const isSaving = isSubmitting || creatingSupplier || updatingSupplier;

  const handleSuccess = () => {
    if (isComponent) {
      closeModal();
    } else {
      navigate(SUPPLIER_LIST_ROUTE);
    }
  };

  const onSubmit = async (data: SupplierFormType) => {
    const body = convertEmptyStringsToNull(data, [
      "address",
      "email",
      "pan_vat_number",
      "contact_person",
      "contact_number",
    ]);

    try {
      const response = isEditMode
        ? await updateSupplier({
            url: `${SUPPLIER_URL}update/${id}`,
            body,
          }).unwrap()
        : await createSupplier({
            url: `${SUPPLIER_URL}create`,
            body,
          }).unwrap();

      handleResponse({
        res: {
          success: true,
          msg: response?.message,
        },
        onSuccess: handleSuccess,
      });
    } catch (error: any) {
      handleError({ error, setError });
    }
  };

  useEffect(() => {
    if (isEditMode && supplierData && supplierData?.data) {
      reset({
        name: supplierData?.data.name || "",
        supplier_code: supplierData?.data.supplier_code || "",
        address: supplierData?.data.address || null,
        contact_number: supplierData?.data.contact_number || null,
        email: supplierData?.data.email || null,
        pan_vat_number: supplierData?.data.pan_vat_number || null,
        contact_person: supplierData?.data.contact_person || null,
      });
    }
  }, [supplierData, isEditMode, reset]);

  const formFields = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <FieldLabel icon={UserRound}>Name of Entity</FieldLabel>
        <Input
          placeholder="Acme Supplies Pvt. Ltd."
          className="w-full"
          {...register("name")}
          error={errors.name?.message}
        />
      </div>

      <div>
        <FieldLabel icon={UserRound}>Contact Person</FieldLabel>
        <Input
          placeholder="Contact person name"
          className="w-full"
          {...register("contact_person")}
          error={errors.contact_person?.message}
        />
      </div>

      <div>
        <FieldLabel icon={Phone}>Contact Number</FieldLabel>
        <Input
          placeholder="9800000000"
          className="w-full"
          digitsOnly
          {...register("contact_number")}
          error={errors.contact_number?.message}
        />
      </div>

      <div>
        <FieldLabel icon={IdCard}>PAN/VAT Number</FieldLabel>
        <Input
          placeholder="Enter PAN/VAT number"
          className="w-full"
          {...register("pan_vat_number")}
          error={errors.pan_vat_number?.message}
        />
      </div>

      <div>
        <FieldLabel icon={IdCard}>Supplier Code</FieldLabel>
        <Input
          placeholder="ASP001"
          className="w-full"
          {...register("supplier_code")}
          error={errors.supplier_code?.message}
        />
      </div>

      <div>
        <FieldLabel icon={Mail}>Email Address</FieldLabel>
        <Input
          type="email"
          placeholder="supplier@example.com"
          className="w-full"
          {...register("email")}
          error={errors.email?.message}
        />
      </div>

      <div className="sm:col-span-2">
        <FieldLabel icon={MapPin}>Address</FieldLabel>
        <Input
          placeholder="Street, City, State"
          className="w-full"
          {...register("address")}
          error={errors.address?.message}
        />
      </div>
    </div>
  );

  const actionBar = (
    <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={() => (isComponent ? closeModal() : navigate(-1))}
        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primaryColor/90 disabled:opacity-60"
      >
        {isSaving && (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
        )}
        {translate(isEditMode ? "Update" : "Save Supplier")}
      </button>
    </div>
  );

  if (isComponent) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {formFields}
        {actionBar}
      </form>
    );
  }

  return (
    <>
      <PageTitle
        title={isEditMode ? "Edit Supplier" : "Add Supplier"}
        isBack
      />
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
        <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primaryColor/10">
              <Building2 className="h-5 w-5 text-primaryColor" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {isEditMode ? "Supplier Details" : "New Supplier"}
              </h3>
              <p className="text-sm text-gray-500">
                Please provide accurate supplier information for billing and
                records.
              </p>
            </div>
          </div>

          {formFields}
          {actionBar}
        </div>
      </form>
    </>
  );
}
