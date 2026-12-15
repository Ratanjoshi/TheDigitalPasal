import { Controller, useForm } from "react-hook-form";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserSchema } from "./schema";
import { z } from "zod";
import {
  useCreateUserMutation,
  useGetUserByIdQuery,
  useUpdateUserMutation,
} from "../../redux/services/authentication";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useEffect, useRef, useState } from "react";
import MediaComponent from "../../components/MediaComponent";
import { useAppSelector } from "../../redux/store/hooks";
import { useDispatch } from "react-redux";
import { clearSelectedMedia } from "../../redux/feature/mediaSlice";
import { useGetRoleQuery } from "../../redux/services/role";
import Select from "../../components/Select";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import useTranslation from "@/locale/useTranslation";
import userImage from "@/assets/user_image.jpeg";
import { trimFormData } from "@/utils/validationHelper";
import { generatePassword } from "@/utils/passwordHelper";
import { RefreshCw } from "lucide-react";

type UserFormType = z.infer<typeof UserSchema>;

type UserFormProps = {
  isOpen: boolean;
  editId: number | null;
  handleCloseDrawer: () => void;
};

const GenderOptions = [
  { label: "Male", value: "male" },
  {
    label: "Female",
    value: "female",
  },
  {
    label: "Others",
    value: "other",
  },
];

export default function UserForm({
  editId,
  handleCloseDrawer,
  isOpen,
}: Readonly<UserFormProps>) {
  const translate = useTranslation();
  const dispatch = useDispatch();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<UserFormType>({
    resolver: zodResolver(UserSchema),
  });

  const emailValue = watch("email");

  const [openMedia, setOpenMedia] = useState<boolean>(false);
  const [roleOptions, setRoleOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [image, setImage] = useState<string>("");
  const imageTouchedRef = useRef(false);
  const selectedImage = useAppSelector((state) => state.media.selectedImage);

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();

  const {
    data: getUser,
    isSuccess: success,
  } = useGetUserByIdQuery(editId, {
    skip: editId === null,
  });
  const { data: roles, isSuccess: roleSuccess } = useGetRoleQuery({
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (!isOpen) return;
    imageTouchedRef.current = false;

    if (editId === null) {
      reset({
        username: "",
        email: "",
        firstName: "",
        lastName: "",
        mobileNo: "",
        mobilePrefix: "",
        roleId: "",
        gender: "",
        password: "",
      });
      setImage("");
    }
  }, [isOpen, editId, reset]);

  useEffect(() => {
    if (!isOpen || editId === null || imageTouchedRef.current || !getUser?.data) {
      return;
    }
    reset({ ...getUser.data, roleId: String(getUser.data.roleId) });
    setImage(getUser.data.imageUrl || "");
  }, [isOpen, editId, getUser, reset, success]);

  useEffect(() => {
    if (roleSuccess && roles?.data?.data) {
      const options = roles?.data?.data.map((each) => ({
        label: each.title,
        value: String(each.id),
      }));
      setRoleOptions(options);
    }
  }, [roles, roleSuccess]);

  const handleGeneratePassword = () => {
    setValue("password", generatePassword(), { shouldValidate: true });
  };

  const passwordSuggestedRef = useRef(false);

  useEffect(() => {
    if (editId !== null) {
      passwordSuggestedRef.current = false;
      return;
    }
    if (passwordSuggestedRef.current) return;
    if (!emailValue?.includes("@")) return;
    if (getValues("password")) return;
    setValue("password", generatePassword(), { shouldValidate: true });
    passwordSuggestedRef.current = true;
  }, [editId, emailValue, getValues, setValue]);

  const handleConfirmImage = () => {
    if (selectedImage) {
      imageTouchedRef.current = true;
      setImage(selectedImage);
    }
    dispatch(clearSelectedMedia());
    setOpenMedia(false);
  };

  const handleResetImage = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    imageTouchedRef.current = true;
    setImage("");
    dispatch(clearSelectedMedia());
  };

  const previewSrc = image ? buildAssetUrl(image) : userImage;

  const onSubmit = async (data: any) => {
    const trimmedData = trimFormData(data);
    const body = {
      ...trimmedData,
      roleId: String(data.roleId),
      isActive: true,
      imageUrl: image ? image : null,
    };
    if (editId === null) {
      try {
        const response = await createUser(body).unwrap();
        handleResponse({
          res: response,
          onSuccess: handleCloseDrawer,
        });
      } catch (error) {
        handleError({ error, setError });
      } finally {
        reset({
          username: "",
          email: "",
          firstName: "",
          lastName: "",
          mobileNo: "",
          mobilePrefix: "",
          roleId: "",
          gender: "",
          password: "",
        });
        setImage("");
      }
    } else {
      try {
        delete body.password;
        const response = await updateUser({ body, id: editId }).unwrap();
        handleResponse({
          res: response,
          onSuccess: handleCloseDrawer,
        });
      } catch (error) {
        handleError({ error, setError });
      }
    }
  };

  return (
    <>
      <div className="mb-[2.5rem]">
        <div className="flex gap-[1.5rem] ">
          <div className="border h-[6.25rem] w-[6.25rem] rounded-[0.375rem] overflow-hidden bg-gray-50">
            <img
              src={previewSrc}
              alt="User"
              className="object-cover h-[6.25rem] w-[6.25rem]"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = userImage;
              }}
            />
          </div>
          <div className="space-y-[1rem]">
            <div className="flex gap-[1rem]">
              <MediaComponent
                title="Upload New Photo"
                handleConfirmImage={handleConfirmImage}
                open={openMedia}
                setOpen={setOpenMedia}
                triggerClassName="bg-primaryColor px-[1.25rem] py-[0.5rem] rounded-[0.375rem] text-white font-[500] text-[0.9375rem]"
              />
              <button
                type="button"
                className="bg-[#EBEEF0] px-[1.25rem] py-[0.5rem] rounded-[0.375rem] font-[500] text-[0.9375rem] whitespace-nowrap"
                onClick={handleResetImage}
              >
                {translate("Reset")}
              </button>
            </div>
            <div>
              <p className="font-[400] text-[0.9375rem] text-[#646e78]">
                {translate("Allowed JPG, GIF or PNG. Max size of 1MB")}
              </p>
            </div>
          </div>
        </div>
      </div>
      <form
        className="grid grid-cols-1 md:grid-cols-2 gap-[1.5rem]"
        autoComplete="off"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="Username"
          placeholder="Username"
          type="text"
          autoComplete="new-username"
          {...register("username")}
          error={errors.username?.message}
        />
        <Input
          label="Email"
          placeholder="test@gmail.com"
          type="text"
          {...register("email")}
          error={errors.email?.message}
        />
        <Input
          label="First Name"
          placeholder="John"
          type="text"
          {...register("firstName")}
          error={errors.firstName?.message}
        />{" "}
        <Input
          label="Last Name"
          placeholder="Doe"
          type="text"
          {...register("lastName")}
          error={errors.lastName?.message}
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
            <Select {...field} options={roleOptions} label="Role Type" />
          )}
        />
        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <div>
              <Select {...field} options={GenderOptions} label="Gender" />
              {errors.gender && (
                <p className="text-red-500 text-sm">{errors.gender.message}</p>
              )}
            </div>
          )}
        />
        {!editId && (
          <div className="space-y-2">
            <Input
              label="Password"
              placeholder="Auto-generated secure password"
              type="password"
              autoComplete="new-password"
              rightSection={
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primaryColor hover:bg-sky-50"
                  title="Generate new password"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Generate
                </button>
              }
              {...register("password")}
              error={errors.password?.message}
            />
            <p className="text-xs text-gray-500">
              A secure password is suggested when you enter an email. Use
              Generate to create a new one.
            </p>
          </div>
        )}
        {/* <Input label="Is Active" type="checkbox" /> */}
        <div />
        <Button type="submit" className="submit-button">
          {" "}
          <div className="flex justify-center items-center gap-[0.5rem] ">
            {translate("Submit")}
          </div>
        </Button>
      </form>
    </>
  );
}
