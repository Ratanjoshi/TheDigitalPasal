import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import Input from "@/components/Input";
import PageTitle from "@/components/PageTitle";
import MediaComponent from "@/components/MediaComponent";
import { ImageInputUI } from "@/components/ImageComponent";
import { IMAGE_BASE_URL } from "@/constants";
import { handleError, handleResponse } from "@/utils/responseHandler";
import {
  useCreateApiMutation,
  useGetApiQuery,
  useUpdateApiMutation,
} from "@/redux/services/crudApi";
import { ADDON_URL } from "@/constants/apiUrlConstants";
import { ADDONS_LIST_ROUTE } from "@/routes/routeNames";
import useImageHandler from "@/hooks/useImageHandler";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AddonSchema } from "./schema";
import { useAppSelector } from "@/redux/store/hooks";
import useTranslation from "@/locale/useTranslation";
import { Loader2 } from "lucide-react";

type AddonFormType = {
  name: string;
  price: number;
  imageUrl?: string | null;
  mediaArr?: string[];
};

const btnPrimary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg bg-primaryColor text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity";
const btnSecondary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors";

const AddEditAddons = () => {
  const translate = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddonFormType>({
    resolver: zodResolver(AddonSchema as z.ZodTypeAny),
    defaultValues: {
      name: "",
      price: undefined,
      imageUrl: "",
      mediaArr: [],
    },
  });

  const [image, setImage] = useState<string>("");

  const { isImageModelOpen, setIsImageModalOpen } = useImageHandler(
    setValue,
    getValues,
    "mediaArr",
  );

  const selectedImage = useAppSelector((state) => state.media.selectedImage);

  const { data: addonData, isSuccess: addonSuccess } = useGetApiQuery(
    { url: `${ADDON_URL}${id}` },
    { skip: !id },
  );
  const [createAddon] = useCreateApiMutation();
  const [updateAddon] = useUpdateApiMutation();

  useEffect(() => {
    if (id && addonSuccess && addonData?.data) {
      const imageUrl = addonData.data.imageUrl || "";
      reset({
        name: addonData.data.name || "",
        price: Number(addonData.data.price || 0),
        imageUrl: imageUrl,
      });
      setImage(
        imageUrl.startsWith(IMAGE_BASE_URL)
          ? imageUrl.replace(IMAGE_BASE_URL, "")
          : imageUrl,
      );
    } else if (!id) {
      reset({ name: "", price: undefined, imageUrl: "", mediaArr: [] });
      setImage("");
    }
  }, [id, addonSuccess, addonData, reset]);

  const onConfirmMedia = () => {
    const selected = typeof selectedImage === "string" ? selectedImage : "";
    if (!selected) {
      setError("imageUrl", {
        type: "manual",
        message: "Please select an image",
      });
      return;
    }
    setImage(selected);
    setValue("imageUrl", selected);
    setIsImageModalOpen(false);
  };

  const onSubmit = async (data: AddonFormType) => {
    const trimmedName = data.name?.trim();

    if (!image) {
      setError("imageUrl", {
        type: "manual",
        message: "Image is required",
      });
      return;
    }

    const body = {
      name: trimmedName,
      price: Number(data.price),
      imageUrl: image,
    };
    try {
      const response = id
        ? await updateAddon({ url: `${ADDON_URL}${id}`, body }).unwrap()
        : await createAddon({ url: `${ADDON_URL}`, body }).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => navigate(ADDONS_LIST_ROUTE),
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  const submitLabel = isEditing ? "Update accessories" : "Save accessories";

  return (
    <>
      <PageTitle
        title={isEditing ? "Edit Accessories" : "Add Accessories"}
        isBack={true}
      />
      <form className="w-full mt-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white shadow-sm">
          <section className="border-b border-gray-100 p-6">
            <h2 className="text-base font-semibold text-gray-900">
              Accessories details
            </h2>
            <p className="mt-1 mb-5 text-sm text-gray-500">
              Add a name, price, and image.
            </p>

            <div className="grid grid-cols-1 gap-5">
              <Input
                label="Name"
                placeholder="Enter name"
                isRequired
                {...register("name")}
                error={errors.name?.message}
              />

              <Input
                label="Price"
                type="number"
                step={0.01}
                placeholder="e.g. 500"
                isRequired
                {...register("price", {
                  setValueAs: (value) =>
                    value === "" || value == null ? undefined : Number(value),
                })}
                error={errors.price?.message}
              />

              <div className="flex w-full max-w-xs flex-col items-start">
                <label className="input-label mb-1 text-start">
                  Image <span className="text-red-500">*</span>
                </label>
                <MediaComponent
                  title={
                    <ImageInputUI
                      image={image}
                      imageMessage="Upload image"
                      boxClassName="h-40 w-full"
                    />
                  }
                  isMultiSelect={false}
                  handleConfirmImage={onConfirmMedia}
                  open={isImageModelOpen}
                  setOpen={setIsImageModalOpen}
                  triggerClassName="block w-full p-0 text-left"
                />
                {errors.imageUrl?.message ? (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.imageUrl.message}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    Square images work best for product listings.
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="flex flex-row justify-start gap-3 rounded-b-xl bg-gray-50 px-6 py-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitLabel}
            </button>
            <button
              type="button"
              onClick={() => navigate(ADDONS_LIST_ROUTE)}
              className={btnSecondary}
            >
              {translate("Cancel")}
            </button>
          </div>
        </div>
      </form>
    </>
  );
};

export default AddEditAddons;
