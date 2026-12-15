import Input from "@/components/Input";
import MediaComponent from "@/components/MediaComponent";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import useTranslation from "@/locale/useTranslation";
import {
  useGetSettingQuery,
  useUpdateSettingMutation,
} from "@/redux/services/settings";
import { z } from "zod";
import { SettingSchema } from "./schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/Button";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "@/redux/store/hooks";
import { useDispatch } from "react-redux";
import { clearSelectedMedia } from "@/redux/feature/mediaSlice";
import { handleError, handleResponse } from "@/utils/responseHandler";
import galleryIcon from "@/assets/gallery_icon.svg";
import Spinner from "@/components/Spinner";
import {
  Button as AriaBtn,
  ColorPicker,
  Dialog,
  DialogTrigger,
  Popover,
  ColorSwatch,
  ColorSlider,
  ColorArea,
  ColorField,
  ColorThumb,
  parseColor,
  Label,
  SliderOutput,
  SliderTrack,
  FieldError,
} from "react-aria-components";
import isValidHex from "@/utils/isValidHex";
import { PRIMARY_COLOR } from "@/constants/projectConstants";

type SettingFormType = z.infer<typeof SettingSchema>;

interface SocialType {
  social_title: string;
  social_url: string;
  fav_icon: string;
}

export default function Settings() {
  const dispatch = useDispatch();
  const translate = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<SettingFormType>({
    resolver: zodResolver(SettingSchema),
    defaultValues: {
      primaryColor: PRIMARY_COLOR, // Default color matching initial colorValue
    },
  });

  // State for image
  const selectedImage = useAppSelector((state) => state.media.selectedImage);
  const [isFaviconOpen, setIsFavIconOpen] = useState<boolean>(false);
  const [isBrandingImage, setIsBrandingImage] = useState<boolean>(false);

  // getting image
  const fav_icon = watch("fav_icon");
  const brandingImage = watch("brandingImage");

  const {
    data: settings,
    isSuccess: success,
    isLoading: loading,
    refetch,
  } = useGetSettingQuery("");
  const [updateSetting] = useUpdateSettingMutation();

  const [colorValue, setColorValue] = React.useState(
    parseColor(PRIMARY_COLOR),
  );
  const [colorFieldValue, setColorFieldValue] = useState<string>("");

  useEffect(() => {
    if (settings?.data) {
      reset({ ...settings.data });
      if (settings.data.primaryColor) {
        try {
          setColorValue(parseColor(settings.data.primaryColor));
        } catch (error) {
          console.error("Invalid color format in settings:", error);
        }
      }
    }
  }, [reset, settings?.data]);

  const handleConfirmImage = (field: string) => {
    switch (field) {
      case "fav_icon":
        setValue("fav_icon", selectedImage);
        setIsFavIconOpen(false);
        break;
      case "brandingImage":
        setValue("brandingImage", selectedImage);
        setIsBrandingImage(false);
        break;
      default:
        break;
    }
    dispatch(clearSelectedMedia());
  };

  const onSubmit = async (data: SettingFormType) => {
    const body = {
      ...data,
      primaryColor: colorValue.toString("hex").toUpperCase(),
    };
    try {
      const response = await updateSetting({
        body,
        id: settings?.data?.id,
      }).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          refetch();
        },
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  if (loading) {
    return <Spinner className="flex justify-center items-center h-full" />;
  }

  return (
    <form
      className="flex w-full min-w-0 max-w-full flex-col gap-[2rem]"
      onSubmit={handleSubmit(onSubmit)}
    >
      {/* Brands */}
      <div className="shadow-xl rounded-[0.5rem]">
        <h2 className="text-start w-full p-[1rem]">
          {translate("Brand Setting")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[1rem] px-[1rem] pb-[3rem] pt-[1rem]">
          <Input
            label="Brand Name"
            placeholder="Brand Name"
            type="text"
            {...register("brand_name")}
            error={errors?.brand_name?.message}
          />
          <Input
            label="Email"
            placeholder="Email"
            type="text"
            {...register("email")}
            error={errors?.email?.message}
          />
          <Input
            label="Primary Phone"
            placeholder="Primary Phone Number"
            digitsOnly
            maxDigits={15}
            {...register("primary_phone")}
            error={errors?.primary_phone?.message}
          />
          <Input
            label="Secondary Phone"
            placeholder="Secondary Phone"
            digitsOnly
            maxDigits={15}
            {...register("secondary_phone")}
            error={errors?.secondary_phone?.message}
          />
          <Input
            label="Address"
            placeholder="Address"
            type="text"
            {...register("address")}
            error={errors?.address?.message}
          />
          <Input
            label="Footer Description"
            placeholder="Footer Description"
            type="text"
            {...register("footer_desc")}
            error={errors?.footer_desc?.message}
          />
          <Input
            label="Google Analytics"
            placeholder="Google Analytics"
            type="text"
            {...register("google_analytics")}
            error={errors?.google_analytics?.message}
          />
          <Input
            label="Map Url"
            placeholder="url from google map"
            type="text"
            {...register("mapUrl")}
            error={errors?.mapUrl?.message}
          />
          <Input
            label="Pan/Vat Number"
            placeholder="Pan/Vat Number"
            type="text"
            {...register("pan_vat_number")}
            error={errors?.pan_vat_number?.message}
          />
          <Input
            label="Opening Balance"
            placeholder="Opening Balance"
            type="number"
            {...register("openingBalance")}
            error={errors?.openingBalance?.message}
          />
        </div>
      </div>
      {/* Images */}
      <div className="w-full min-w-0 overflow-hidden shadow-xl rounded-[0.5rem]">
        <h2 className="text-start w-full p-[1rem]">
          {translate("Image Settings")}
        </h2>
        <div className="flex w-full min-w-0 flex-col gap-6 px-4 py-8 sm:flex-row sm:flex-wrap sm:gap-8 lg:gap-16">
          <div className="flex w-full min-w-0 max-w-full flex-col items-stretch sm:max-w-[307px]">
            <label className="font-[400] text-[0.75rem] text-start mb-[2px] text-[#626c78]">
              {translate("Favicon Image")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <MediaComponent
              title={<ImageInputUI type="large" image={fav_icon} />}
              handleConfirmImage={() => handleConfirmImage("fav_icon")}
              open={isFaviconOpen}
              setOpen={setIsFavIconOpen}
              triggerClassName="block w-full min-w-0 max-w-full text-left"
            />
          </div>
          <div className="flex w-full min-w-0 max-w-full flex-col items-stretch sm:max-w-[307px]">
            <label className="font-[400] text-[0.75rem] text-start mb-[2px] text-[#626c78]">
              {translate("Branding Image")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <MediaComponent
              title={<ImageInputUI type="large" image={brandingImage} />}
              handleConfirmImage={() => handleConfirmImage("brandingImage")}
              open={isBrandingImage}
              setOpen={setIsBrandingImage}
              triggerClassName="block w-full min-w-0 max-w-full text-left"
            />
          </div>
          <div className="flex w-full min-w-0 flex-col items-start">
            <label className="font-[400] text-[0.75rem] text-start mb-[2px] text-[#626c78]">
              {translate("Primary Color")}{" "}
            </label>
            <ColorPicker
              value={colorValue}
              onChange={(value) => {
                setColorValue(value);
                setValue("primaryColor", value.toString("hex").toUpperCase(), {
                  shouldValidate: true,
                });
              }}
            >
              <DialogTrigger>
                <AriaBtn className="flex items-center gap-3 px-4 py-2">
                  <ColorSwatch className="size-8 rounded" />
                  <span className="text-sm font-medium">Primary Color</span>
                </AriaBtn>
                <Popover
                  placement="bottom start"
                  className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-64 sm:w-80 transition-all duration-200 ease-in-out"
                >
                  <Dialog className="flex flex-col gap-4">
                    <ColorArea
                      colorSpace="hsb"
                      xChannel="saturation"
                      yChannel="brightness"
                      value={colorValue}
                      onChange={(value) => {
                        setColorValue(value);
                        setValue(
                          "primaryColor",
                          value.toString("hex").toUpperCase(),
                          {
                            shouldValidate: true,
                          },
                        );
                      }}
                      className="size-48 sm:size-64 rounded-md"
                    >
                      <ColorThumb
                        className={`size-8 rounded-full border-2 border-white`}
                      >
                        <div className="size-full rounded-full border-2 border-black"></div>
                      </ColorThumb>
                    </ColorArea>
                    <ColorSlider
                      colorSpace="hsb"
                      channel="hue"
                      value={colorValue}
                      onChange={(value) => {
                        setColorValue(value);
                        setValue(
                          "primaryColor",
                          value.toString("hex").toUpperCase(),
                          {
                            shouldValidate: true,
                          },
                        );
                      }}
                      className={`w-full h-4 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-cyan-500 to-blue-500`}
                    >
                      <SliderTrack className={`w-full h-4 relative`}>
                        <ColorThumb
                          className={`size-8 absolute top-[50%] translate-y-[50%] rounded-full border-2 border-white`}
                        >
                          <div className="size-full rounded-full border-2 border-black"></div>
                        </ColorThumb>
                      </SliderTrack>
                    </ColorSlider>
                    <ColorField
                      value={colorValue}
                      onChange={(value) => {
                        setColorValue(value);
                        setValue(
                          "primaryColor",
                          value.toString("hex").toUpperCase(),
                          {
                            shouldValidate: true,
                          },
                        );
                      }}
                      className="flex flex-col gap-1"
                    >
                      <Label className="text-sm font-medium text-gray-700">
                        Hex Color
                      </Label>
                      <Input
                        value={
                          colorFieldValue.trim().length > 0
                            ? colorFieldValue
                            : colorValue.toString("hex").toUpperCase()
                        }
                        onChange={(e) => {
                          const hex = e.target.value.replace("#", "");
                          setColorFieldValue(hex);
                          if (isValidHex(hex)) {
                            const newColor = parseColor(`#${hex}`);
                            setColorValue(newColor);
                            setValue(
                              "primaryColor",
                              newColor.toString("hex").toUpperCase(),
                              {
                                shouldValidate: true,
                              },
                            );
                          }
                        }}
                        placeholder="#RRGGBB"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors duration-150"
                      />
                      <FieldError className="text-sm text-red-500">
                        {errors?.primaryColor?.message}
                      </FieldError>
                    </ColorField>
                  </Dialog>
                </Popover>
              </DialogTrigger>
            </ColorPicker>
          </div>
        </div>
      </div>

      <Button type="submit" className="submit-button w-fit">
        <div className="flex justify-center items-center gap-[0.5rem] text-white px-[1.5rem] py-[0.5rem]">
          {translate("Submit")}
        </div>
      </Button>
    </form>
  );
}

const ImageInputUI = ({ type, image }: { type: string; image?: string }) => {
  const translate = useTranslation();
  return (
    <div className="w-full min-w-0 max-w-full">
      <div
        className={`flex h-[180px] w-full max-w-full items-center justify-center overflow-hidden rounded-[6px] border border-[#C9CBD1] ${
          type === "small" ? "sm:max-w-[147px]" : "sm:max-w-[307px]"
        }`}
      >
        {image ? (
          <img
            src={buildAssetUrl(image)}
            alt="Gallery Icon"
            className="h-[60px] w-full max-w-full object-contain px-3"
          />
        ) : (
          <img
            src={galleryIcon}
            alt="Gallery Icon"
            className="max-h-16 max-w-[80%] object-contain"
          />
        )}
      </div>
      {type === "large" && (
        <p className="mt-[2px] text-start text-[0.75rem] font-[400] text-[#626c78]">
          {translate("Allowed JPG, GIF or PNG. Max size of 1MB")}
        </p>
      )}
    </div>
  );
};
