import CustomDialog from "@/components/Dialog";
import Input from "@/components/Input";
import Select from "@/components/Select";
import { Controller, FieldErrors, useForm, useFieldArray } from "react-hook-form";
import { FaPlus, FaTrash } from "react-icons/fa";
import AddEditProductCategory from "../ProductCategory/AddEditProductCategory";
import MediaComponent from "@/components/MediaComponent";
import { MultipleImageInputUI } from "@/components/ImageComponent";
import { ProductSchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { PRODUCT_LIST_ROUTE } from "@/routes/routeNames";
import {
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductByIdMutation,
} from "@/redux/services/product";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import useImageHandler from "@/hooks/useImageHandler";
import { useListAllProductCategoryQuery } from "@/redux/services/productCategory";
import Drawer from "@/components/Drawer";
import ListCategoryDetails from "./ListCategoryDetails";
import { ADDON_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { IMAGE_BASE_URL } from "@/constants";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { ExternalLink, Loader2 } from "lucide-react";
import Toast from "@/components/Toast";
import ToggleSwitch from "@/components/Switch";

type ProductFormType = z.infer<typeof ProductSchema>;

const btnPrimary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg bg-primaryColor text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity";
const btnSecondary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors";
const btnOutline =
  "inline-flex items-center justify-center h-10 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors gap-1.5";

const toNumberOrUndefined = (value: unknown) =>
  value === "" || value === null || value === undefined
    ? undefined
    : Number(value);

const defaultFormValues: ProductFormType = {
  productCode: "",
  barcode: "",
  name: "",
  productCategoryId: "" as unknown as number,
  description: "",
  hasVariant: false,
  variants: [],
  price: undefined,
  quantity: undefined,
  mediaArr: [],
  addons: [],
};

const sanitizeProductCode = (value: string) =>
  value
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9_-]/g, "");

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormType>({
    resolver: zodResolver(ProductSchema),
    defaultValues: defaultFormValues,
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "variants",
  });

  const hasVariant = watch("hasVariant");
  const selectedAddons = watch("addons");

  const setTrackBySize = (enabled: boolean) => {
    setValue("hasVariant", enabled, { shouldDirty: true, shouldValidate: true });
    if (!enabled) {
      replace([]);
      return;
    }
    if (fields.length > 0) return;
    const sku = sanitizeProductCode(getValues("productCode") || "");
    replace(
      ["S", "M", "L", "XL", "XXL"].map((size) => ({
        name: size,
        barcode: sku ? `${sku}-${size}` : "",
        price: undefined as unknown as number,
        quantity: 0,
      })),
    );
  };

  const {
    currentImageIndex,
    isImageModelOpen,
    setIsImageModalOpen,
    handleConfirmImage,
  } = useImageHandler(setValue, getValues, "mediaArr");

  const watchedMedia = (watch("mediaArr") || []) as string[];

  const handleRemoveImage = (index: number) => {
    const next = watchedMedia.filter((_, i) => i !== index);
    setValue("mediaArr", next, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addonDrawerOpen, setAddonDrawerOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [addonSearch, setAddonSearch] = useState("");
  const [productCategoryOptions, setProductCategoryOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const { data: product, isSuccess: success } = useGetProductByIdQuery(id, {
    skip: !id,
  });

  const { data: productCategory, isSuccess: productCategorySuccess } =
    useListAllProductCategoryQuery({ page: 1, limit: 100 });

  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductByIdMutation();
  const { data: addonListData } = useGetApiQuery({ url: `${ADDON_URL}` });

  const toggleAddon = (addonId: number) => {
    const current = Array.isArray(selectedAddons) ? [...selectedAddons] : [];
    const index = current.indexOf(addonId);
    if (index > -1) current.splice(index, 1);
    else current.push(addonId);
    setValue("addons", current, { shouldValidate: true, shouldDirty: true });
  };

  useEffect(() => {
    if (id && product?.data) {
      const price = product.data.hasVariant
        ? 0
        : Number(product.data.price || 0);
      reset({
        ...product.data,
        productCode: product.data.productCode || "",
        barcode: product.data.barcode || "",
        productCategoryId: Number(product.data.productCategoryId),
        description: product.data.description ?? "",
        variants: (product.data.variants || []).map((v: any) => ({
          ...v,
          barcode: v.barcode || "",
        })),
        price,
        quantity: product.data.hasVariant
          ? 0
          : Number(product.data.quantity ?? 0),
        mediaArr: product.data.mediaArr?.map((each) => each.imageUrl) || [],
        addons: Array.isArray((product.data as any)?.addons)
          ? (product.data as any).addons.map((a: any) => a.id)
          : [],
      });
      setSelectedOption(product.data.productCategoryId);
    } else if (!id) {
      reset(defaultFormValues);
    }
  }, [success, product, reset, id]);

  const onInvalid = (formErrors: FieldErrors<ProductFormType>) => {
    const firstError = Object.values(formErrors).find(
      (error) => error && "message" in error && error.message,
    );
    Toast(
      String(firstError?.message || "Please fix the highlighted fields before saving."),
      "error",
    );
  };

  useEffect(() => {
    if (productCategorySuccess && productCategory?.data?.data) {
      setProductCategoryOptions(
        productCategory.data.data.map((each) => ({
          label: each.name,
          value: String(each.id),
        })),
      );
    }
  }, [productCategory, productCategorySuccess]);

  const onSubmit = async (data: ProductFormType) => {
    const trimmedDescription = data.description?.trim();
    const sku = sanitizeProductCode(data.productCode);
    const body = {
      ...data,
      productCode: sku,
      barcode: data.hasVariant
        ? null
        : data.barcode?.trim() || sku || null,
      price: data.hasVariant ? 0 : Number(data.price || 0),
      quantity: data.hasVariant ? 0 : Number(data.quantity ?? 0),
      productCategoryId: Number(data.productCategoryId),
      variants: data.hasVariant
        ? (data.variants || []).map((variant) => {
            const sizeCode = String(variant.name || "")
              .trim()
              .toUpperCase()
              .replace(/\s+/g, "-")
              .replace(/[^A-Z0-9_-]/g, "");
            return {
              name: variant.name,
              barcode:
                variant.barcode?.trim() ||
                (sizeCode && sku ? `${sku}-${sizeCode}` : null),
              price: variant.price,
              quantity: variant.quantity ?? 0,
            };
          })
        : [],
      description: trimmedDescription ? trimmedDescription : null,
    };
    try {
      const response = id
        ? await updateProduct({ body, id }).unwrap()
        : await createProduct(body).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => navigate(PRODUCT_LIST_ROUTE),
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  return (
    <>
      <form
        className="w-full mt-4"
        onSubmit={handleSubmit(onSubmit, onInvalid)}
      >
        <div className="w-full bg-white rounded-xl border border-gray-200 shadow-sm">
          {/* Basic info */}
          <section className="p-6 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">
              Basic information
            </h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Product code, name, category, pricing, and stock
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <Input
                label="Product Code"
                placeholder="e.g. NRV-TEE-001"
                {...register("productCode", {
                  onBlur: (event) => {
                    const sanitized = sanitizeProductCode(event.target.value);
                    setValue("productCode", sanitized, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    if (!hasVariant) {
                      const currentBarcode = (
                        getValues("barcode") || ""
                      ).trim();
                      if (!currentBarcode && sanitized) {
                        setValue("barcode", sanitized, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }
                  },
                })}
                error={errors.productCode?.message}
                isRequired
              />
              {!hasVariant ? (
                <Input
                  label="Barcode"
                  placeholder="Auto-fills from product code"
                  {...register("barcode")}
                  error={errors.barcode?.message}
                />
              ) : null}
              <Input
                label="Product Name"
                placeholder="Enter product name"
                {...register("name")}
                error={errors.name?.message}
                isRequired
              />
              {!hasVariant && (
                <Input
                  label="Price"
                  type="number"
                  step={0.01}
                  placeholder="0.00"
                  {...register("price", { setValueAs: toNumberOrUndefined })}
                  error={errors.price?.message}
                  isRequired
                />
              )}
              {!hasVariant && (
                <Input
                  label="Quantity"
                  type="number"
                  step={1}
                  min={0}
                  placeholder="0"
                  {...register("quantity", { setValueAs: toNumberOrUndefined })}
                  error={errors.quantity?.message}
                  isRequired
                />
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Track by size
                </p>
                <p className="text-xs text-gray-500">
                  Turns on S–XXL stock and a barcode per size
                </p>
              </div>
              <ToggleSwitch isActive={hasVariant} onToggle={setTrackBySize} />
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 items-end">
              <Controller
                name="productCategoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value ? String(field.value) : ""}
                    options={productCategoryOptions}
                    className="w-full"
                    label="Category"
                    onChange={(event) => {
                      const nextValue = Number(event.target.value);
                      field.onChange(nextValue);
                      setSelectedOption(nextValue);
                    }}
                    error={errors.productCategoryId?.message}
                    isRequired
                  />
                )}
              />
              <div className="flex flex-wrap gap-2 lg:pb-1">
                <button
                  type="button"
                  className={btnOutline}
                  onClick={() => setDrawerOpen(true)}
                  disabled={!selectedOption}
                >
                  <ExternalLink size={14} />
                  View category
                </button>
                <CustomDialog
                  buttonTitle={
                    <span className={btnOutline}>
                      <FaPlus size={12} />
                      New category
                    </span>
                  }
                  dialogOpen={dialogOpen}
                  setDialogOpen={setDialogOpen}
                  title="Add Category"
                  contentClassName="w-[min(calc(100vw-2rem),20rem)] sm:w-[min(100%,36rem)] max-w-xl"
                >
                  <AddEditProductCategory
                    isComponent={true}
                    closeModal={() => setDialogOpen(false)}
                  />
                </CustomDialog>
              </div>
            </div>
          </section>

          {/* Media & description */}
          <section className="p-6 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">
              Images & description
            </h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Upload photos and optionally describe this product
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="input-label block mb-2">Product images</label>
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
                  triggerClassName="w-full block"
                />
              </div>

              {(!id || success) && (
                <div className="flex flex-col">
                  <label className="input-label mb-2">
                    Description{" "}
                    <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    {...register("description")}
                    className={`w-full flex-1 min-h-[180px] p-3 border rounded-lg bg-white text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-primaryColor/25 focus:border-primaryColor ${
                      errors.description ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="Describe fabric, fit, care instructions, etc."
                  />
                  {errors.description?.message && (
                    <p className="mt-1 text-sm text-red-500">
                      {errors.description.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Accessories */}
          <section className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Accessories
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Optional items sold alongside this product
                </p>
              </div>
              <button
                type="button"
                className={btnOutline}
                onClick={() => setAddonDrawerOpen(true)}
              >
                Manage accessories
                {Array.isArray(selectedAddons) && selectedAddons.length > 0 && (
                  <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primaryColor text-white text-xs px-1.5">
                    {selectedAddons.length}
                  </span>
                )}
              </button>
            </div>
            {Array.isArray(selectedAddons) && selectedAddons.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {(addonListData?.data?.data || [])
                  .filter((a: any) => selectedAddons.includes(a.id))
                  .map((a: any) => (
                    <span
                      key={a.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full bg-gray-100 border border-gray-200 text-gray-700"
                    >
                      {a.name}
                      <button
                        type="button"
                        onClick={() => toggleAddon(a.id)}
                        className="text-gray-400 hover:text-red-500 ml-0.5"
                        aria-label={`Remove ${a.name}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No accessories selected</p>
            )}
          </section>

          {hasVariant && (
            <section className="p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Sizes
              </h2>
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 items-end p-4 rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <Input
                      label="Size"
                      placeholder="e.g. XL"
                      {...register(`variants.${index}.name`, {
                        onBlur: (event) => {
                          const size = String(event.target.value || "")
                            .trim()
                            .toUpperCase()
                            .replace(/\s+/g, "-")
                            .replace(/[^A-Z0-9_-]/g, "");
                          const sku = sanitizeProductCode(
                            getValues("productCode") || "",
                          );
                          const current = (
                            getValues(`variants.${index}.barcode`) || ""
                          ).trim();
                          if (size && sku && !current) {
                            setValue(
                              `variants.${index}.barcode`,
                              `${sku}-${size}`,
                              { shouldDirty: true, shouldValidate: true },
                            );
                          }
                        },
                      })}
                      error={errors.variants?.[index]?.name?.message}
                    />
                    <Input
                      label="Barcode"
                      placeholder="Auto: SKU-SIZE"
                      {...register(`variants.${index}.barcode`)}
                      error={errors.variants?.[index]?.barcode?.message}
                    />
                    <Input
                      label="Price"
                      type="number"
                      step={0.01}
                      placeholder="0.00"
                      {...register(`variants.${index}.price`, {
                        setValueAs: toNumberOrUndefined,
                      })}
                      error={errors.variants?.[index]?.price?.message}
                    />
                    <Input
                      label="Quantity"
                      type="number"
                      placeholder="0"
                      {...register(`variants.${index}.quantity`, {
                        setValueAs: toNumberOrUndefined,
                      })}
                      error={errors.variants?.[index]?.quantity?.message}
                    />
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="flex items-center gap-1.5 h-10 text-sm text-red-600 hover:text-red-700"
                    >
                      <FaTrash size={13} />
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className={btnOutline}
                  onClick={() =>
                    append({
                      name: "",
                      barcode: "",
                      price: undefined as unknown as number,
                      quantity: 0,
                    })
                  }
                >
                  <FaPlus size={12} />
                  Add size
                </button>
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="px-6 py-4 flex flex-row justify-start gap-3 bg-gray-50 rounded-b-xl">
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isEditing ? "Update product" : "Save product"}
            </button>
            <button
              type="button"
              onClick={() => navigate(PRODUCT_LIST_ROUTE)}
              className={btnSecondary}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>

      <Drawer
        isOpen={drawerOpen}
        setIsOpen={setDrawerOpen}
        width="w-full sm:w-[30rem]"
      >
        <ListCategoryDetails id={selectedOption} />
      </Drawer>

      <Drawer
        isOpen={addonDrawerOpen}
        setIsOpen={setAddonDrawerOpen}
        width="w-full lg:w-[40%]"
      >
        <div className="flex flex-col gap-4 p-5">
          <div>
            <h3 className="text-lg font-semibold">Select accessories</h3>
            <p className="mt-1 text-sm text-gray-500">
              {Array.isArray(selectedAddons) ? selectedAddons.length : 0}{" "}
              selected
            </p>
          </div>

          <input
            value={addonSearch}
            onChange={(e) => setAddonSearch(e.target.value)}
            placeholder="Search..."
            className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primaryColor/25"
          />

          <div className="max-h-[min(40vh,16rem)] space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-2">
            {(addonListData?.data?.data || [])
              .filter((a: any) =>
                a.name.toLowerCase().includes(addonSearch.toLowerCase()),
              )
              .map((addon: any) => {
                const checked = (selectedAddons || []).includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                      checked
                        ? "border-primaryColor bg-primaryColor/5"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={
                        addon.imageUrl?.startsWith("http")
                          ? addon.imageUrl
                          : `${IMAGE_BASE_URL}${addon.imageUrl}`
                      }
                      alt=""
                      className="h-12 w-12 shrink-0 rounded bg-gray-100 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DishPlaceHolder;
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {addon.name}
                      </p>
                      <p className="text-xs text-gray-500">Rs. {addon.price}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        checked
                          ? "bg-primaryColor text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {checked ? "Added" : "Add"}
                    </span>
                  </button>
                );
              })}
          </div>

          <button
            type="button"
            className={`${btnPrimary} w-full`}
            onClick={() => setAddonDrawerOpen(false)}
          >
            Done
          </button>
        </div>
      </Drawer>
    </>
  );
}
