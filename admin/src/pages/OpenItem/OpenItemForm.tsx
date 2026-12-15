import Input from "@/components/Input";
import Select from "@/components/Select";
import { Controller, useForm } from "react-hook-form";
import MediaComponent from "@/components/MediaComponent";
import { MultipleImageInputUI } from "@/components/ImageComponent";
import Button from "@/components/Button";
import { OpenItemSchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { OPEN_ITEM_LIST_ROUTE } from "@/routes/routeNames";
import OpenItemPriceDisplay from "./OpenItemPriceDisplay";
import {
  getOpenItemDiscountPercent,
  hasOpenItemDiscount,
} from "./schema";

import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import useImageHandler from "@/hooks/useImageHandler";
import {
  useCreateApiMutation,
  useGetApiQuery,
  useUpdateApiMutation,
} from "@/redux/services/crudApi";
import { OPEN_ITEM_URL, DEPARTMENT_URL } from "@/constants/apiUrlConstants";
import { stripEmptyDescription } from "@/utils/optionalDescription";
import { Department } from "../../types/department";

type OpenItemFormType = z.infer<typeof OpenItemSchema>;

export default function OpenItemForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    reset,
    formState: { errors },
  } = useForm<OpenItemFormType>({
    resolver: zodResolver(OpenItemSchema),
    defaultValues: {
      name: "",
      description: "",
      quantity: undefined,
      originalPrice: undefined,
      price: undefined,
      departmentId: undefined,
      stockStatus: "in_stock",
      mediaArr: [],
    },
  });

  const {
    currentImageIndex,
    isImageModelOpen,
    setIsImageModalOpen,
    handleConfirmImage,
  } = useImageHandler(setValue, getValues, "mediaArr");

  const { data: openItem, isSuccess: success } = useGetApiQuery(
    { url: `${OPEN_ITEM_URL}${id}` },
    {
      skip: !id,
    },
  );

  const [createOpenItem] = useCreateApiMutation();
  const [updateOpenItem] = useUpdateApiMutation();
  const [departments, setDepartments] = useState<
    { value: number; label: string }[]
  >([]);

  // Fetch departments
  const { data: departmentsData } = useGetApiQuery({
    url: `${DEPARTMENT_URL}list?page=1&limit=100`,
  });

  useEffect(() => {
    if (departmentsData?.data?.data) {
      const deptOptions = departmentsData.data.data.map(
        (department: Department) => ({
          value: department.id,
          label: department.name,
        }),
      );
      setDepartments(deptOptions);
    }
  }, [departmentsData]);

  useEffect(() => {
    if (id && success && openItem?.data) {
      reset({
        name: openItem.data.name,
        description: openItem.data.description || "",
        quantity: openItem.data.quantity,
        originalPrice: openItem.data.originalPrice
          ? Number(openItem.data.originalPrice)
          : undefined,
        price:
          openItem.data.price != null && Number(openItem.data.price) > 0
            ? Number(openItem.data.price)
            : undefined,
        departmentId: openItem.data.departmentId,
        stockStatus: openItem.data.stockStatus,
        mediaArr:
          openItem.data.mediaArr?.map((each: any) => each.imageUrl) || [],
      });
    }
  }, [success, openItem, reset, id]);

  const onSubmit = async (data: OpenItemFormType) => {
    const body = stripEmptyDescription({
      ...data,
      quantity: Number(data.quantity),
      price:
        data.price != null && !Number.isNaN(Number(data.price))
          ? Number(data.price)
          : undefined,
      originalPrice:
        data.originalPrice !== undefined && data.originalPrice !== null
          ? Number(data.originalPrice)
          : undefined,
      departmentId: Number(data.departmentId),
    });
    try {
      const response = id
        ? await updateOpenItem({ url: `${OPEN_ITEM_URL}${id}`, body }).unwrap()
        : await createOpenItem({ url: `${OPEN_ITEM_URL}`, body }).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => navigate(OPEN_ITEM_LIST_ROUTE),
      });
    } catch (error) {
      console.error("API Error:", error);
      handleError({ error, setError });
    }
  };

  const watchedMedia = (watch("mediaArr") || []) as string[];

  const handleRemoveImage = (index: number) => {
    const next = watchedMedia.filter((_, i) => i !== index);
    setValue("mediaArr", next, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const stockStatusOptions = [
    { value: "in_stock", label: "In Stock" },
    { value: "out_of_stock", label: "Out of Stock" },
    { value: "low_stock", label: "Low Stock" },
  ];

  const watchedOriginalPrice = watch("originalPrice");
  const watchedSalePrice = watch("price");
  const showDiscountPreview = hasOpenItemDiscount(
    watchedOriginalPrice,
    watchedSalePrice,
  );

  return (
    <form
      className="form-container grid grid-cols-1 gap-[1rem] mt-[1rem]"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Input
        label={"Name"}
        placeholder={"Enter Open Item Name"}
        className="w-1/2"
        {...register("name")}
        error={errors.name?.message}
      />

      <div className="md:w-1/2 w-full">
        <label className="input-label flex mb-[2px]">Description (optional)</label>
        <textarea
          value={watch("description") || ""}
          onChange={(e) => setValue("description", e.target.value)}
          className={`w-full p-2 border rounded bg-white ${
            errors.description ? "border-red-500" : "border-gray-300"
          }`}
          rows={4}
          placeholder="Enter open item description..."
        />
        {errors.description?.message && (
          <p className="mt-1 text-sm text-red-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <Input
        label={"Quantity"}
        type="number"
        className="w-1/2"
        placeholder={"Enter quantity"}
        {...register("quantity", {
          setValueAs: (value) =>
            value === "" || value == null ? undefined : Number(value),
        })}
        error={errors.quantity?.message}
      />

      <div className="w-1/2">
        <Controller
          name="departmentId"
          control={control}
          render={({ field }) => (
            <>
              <label className="input-label block mb-1">Department</label>
              <Select
                {...field}
                options={departments}
                className="w-full"
                error={errors.departmentId?.message}
              />
            </>
          )}
        />
      </div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label={"Original Price"}
          type="number"
          step={0.01}
          placeholder={"e.g. 1000"}
          {...register("originalPrice", { valueAsNumber: true })}
          error={errors.originalPrice?.message}
        />

        <Input
          label={"Sale Price"}
          type="number"
          step={0.01}
          placeholder={"e.g. 700"}
          {...register("price", {
            setValueAs: (value) =>
              value === "" || value == null ? undefined : Number(value),
          })}
          error={errors.price?.message}
        />
      </div>

      {showDiscountPreview && (
        <div className="max-w-md rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-emerald-800">
            Discount Preview
          </p>
          <OpenItemPriceDisplay
            originalPrice={watchedOriginalPrice}
            salePrice={watchedSalePrice}
            variant="detailed"
          />
          <p className="mt-2 text-xs text-emerald-700">
            Customers save {getOpenItemDiscountPercent(watchedOriginalPrice, watchedSalePrice)}% on this custom sale item.
          </p>
        </div>
      )}

      <Controller
        name="stockStatus"
        control={control}
        render={({ field }) => (
          <Select
            {...field}
            label={"Stock Status"}
            options={stockStatusOptions}
            className="w-1/2"
            error={errors.stockStatus?.message}
          />
        )}
      />

      <div className="flex w-full max-w-2xl flex-col items-start">
        <label className="input-label mb-2 text-start">Images</label>
        <MediaComponent
          title={
            <MultipleImageInputUI
              images={watchedMedia}
              imageIndex={currentImageIndex}
              fullWidth
              onRemove={handleRemoveImage}
            />
          }
          isMultiSelect={true}
          handleConfirmImage={() => handleConfirmImage("mediaArr")}
          open={isImageModelOpen}
          setOpen={setIsImageModalOpen}
          triggerClassName="block w-full"
        />
      </div>

      <div className="flex justify-start">
        <Button type="submit" className="submit-button w-[5rem]">
          <div className="flex justify-center items-center gap-[0.5rem] text-white">
            {"Submit"}
          </div>
        </Button>
      </div>
    </form>
  );
}
