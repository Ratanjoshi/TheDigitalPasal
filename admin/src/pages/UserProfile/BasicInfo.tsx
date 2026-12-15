import { Controller, useForm } from "react-hook-form";
import Button from "@/components/Button";
import Input from "@/components/Input";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/redux/services/authentication";
import { useEffect, useState } from "react";
import MediaComponent from "@/components/MediaComponent";
import { useAppSelector } from "@/redux/store/hooks";
import { useDispatch } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";
import { clearSelectedMedia } from "@/redux/feature/mediaSlice";
import { setProfile } from "@/redux/feature/profileSlice";
import { z } from "zod";
import { UserSchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import useTranslation from "@/locale/useTranslation";
import userImage from "@/assets/user_image.jpeg";
import { trimFormData } from "@/utils/validationHelper";
import Select from "@/components/Select";
import { useGetRoleQuery } from "@/redux/services/role";

type UserFormType = z.infer<typeof UserSchema>;

function normalizeOptional(value: unknown) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

export default function BasicInfo() {
  const translate = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormType>({ resolver: zodResolver(UserSchema) });

  const userId = useAppSelector((state) => state.auth.id);
  const {
    data: getUser,
    isSuccess: success,
    refetch: refetchProfile,
  } = useGetProfileQuery(userId ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });
  const [updateProfile, { isLoading: updating }] = useUpdateProfileMutation();
  const { data: roles, isSuccess: roleSuccess } = useGetRoleQuery({
    page: 1,
    limit: 100,
  });

  const [image, setImage] = useState<string>("");
  const [openMedia, setOpenMedia] = useState<boolean>(false);
  const selectedImage = useAppSelector((state) => state.media.selectedImage);

  const [roleOptions, setRoleOptions] = useState<
    { label: string; value: string }[]
  >([]);

  useEffect(() => {
    if (roleSuccess && roles?.data?.data) {
      const options = roles?.data?.data.map((each) => ({
        label: each.title,
        value: String(each.id),
      }));
      setRoleOptions(options);
    }
  }, [roles, roleSuccess]);

  useEffect(() => {
    if (getUser?.data) {
      const profile = getUser.data;
      reset({
        username: profile.username ?? "",
        email: profile.email ?? "",
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        mobileNo: profile.mobileNo ?? "",
        mobilePrefix: profile.mobilePrefix ?? "",
        gender: profile.gender ?? "",
        roleId: profile.roleId != null ? String(profile.roleId) : undefined,
      });
      setImage(profile.imageUrl || "");
    }
  }, [getUser, success, reset]);

  const handleConfirmImage = () => {
    if (!selectedImage) return;
    setImage(selectedImage);
    dispatch(clearSelectedMedia());
    setOpenMedia(false);
  };

  const handleDiscardButton = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    navigate("/admin/dashboard");
  };

  const onSubmit = async (data: UserFormType) => {
    const trimmedData = trimFormData(data);
    const body = {
      username: trimmedData.username,
      email: trimmedData.email,
      firstName: normalizeOptional(trimmedData.firstName) ?? null,
      lastName: normalizeOptional(trimmedData.lastName) ?? null,
      mobileNo: normalizeOptional(trimmedData.mobileNo) ?? null,
      mobilePrefix: normalizeOptional(trimmedData.mobilePrefix) ?? null,
      gender: normalizeOptional(trimmedData.gender) ?? null,
      imageUrl: image || null,
    };

    try {
      const response = await updateProfile(body).unwrap();
      handleResponse({
        res: response,
        onSuccess: async () => {
          const refreshed = await refetchProfile();
          if (refreshed.data?.data) {
            dispatch(setProfile(refreshed.data.data));
          }
        },
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  const previewSrc = image ? buildAssetUrl(image) : userImage;

  return (
    <div className="relative min-w-0">
      <div className="mb-8 flex w-full max-w-full flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start sm:gap-6 sm:p-5 lg:p-6">
        <div className="mx-auto h-[100px] w-[100px] shrink-0 overflow-hidden rounded-md border bg-gray-50 sm:mx-0">
          <img
            src={previewSrc}
            alt="User"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = userImage;
            }}
          />
        </div>
        <div className="min-w-0 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
            <MediaComponent
              title="Upload New Photo"
              handleConfirmImage={handleConfirmImage}
              open={openMedia}
              setOpen={setOpenMedia}
              triggerClassName="bg-primaryColor px-5 py-2 rounded-md text-white font-medium text-sm"
            />
            <button
              type="button"
              className="rounded-md bg-[#EBEEF0] px-5 py-2 text-sm font-medium"
              onClick={() => setImage("")}
            >
              {translate("Reset")}
            </button>
          </div>
          <p className="text-center text-sm text-[#646e78] sm:text-left">
            {translate("Allowed JPG, GIF or PNG. Max size of 1MB")}
          </p>
        </div>
      </div>
      <form
        className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="Username"
          placeholder="Username"
          type="text"
          {...register("username")}
          error={errors.username?.message}
        />
        <Input
          label="Email"
          placeholder="Email"
          type="text"
          {...register("email")}
          error={errors?.email?.message}
        />
        <Input
          label="First Name"
          placeholder="John"
          type="text"
          {...register("firstName")}
          error={errors?.firstName?.message}
        />
        <Input
          label="Last Name"
          placeholder="Doe"
          type="text"
          {...register("lastName")}
          error={errors?.lastName?.message}
        />
        <Input
          label="Mobile No"
          placeholder="98********"
          digitsOnly
          {...register("mobileNo")}
          error={errors.mobileNo?.message}
        />
        <Input
          label="Mobile Prefix"
          placeholder="+977"
          phonePrefix
          {...register("mobilePrefix")}
          error={errors.mobilePrefix?.message}
        />
        <Controller
          name="roleId"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              value={field.value != null ? String(field.value) : ""}
              options={roleOptions}
              label="Role Type"
              disabled
            />
          )}
        />
        <Input
          label="Gender"
          placeholder="Male"
          type="text"
          {...register("gender")}
          error={errors.gender?.message}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end lg:col-span-2">
          <Button
            type="submit"
            className="submit-button w-full sm:w-auto"
            disabled={isSubmitting || updating}
          >
            <div className="flex items-center justify-center gap-2">
              {translate("Submit")}
            </div>
          </Button>
          <button
            type="button"
            className="w-full rounded-md bg-gray-400 px-5 py-2 sm:w-auto"
            onClick={handleDiscardButton}
          >
            <div className="flex items-center justify-center gap-2">
              {translate("Discard")}
            </div>
          </button>
        </div>
      </form>
    </div>
  );
}
