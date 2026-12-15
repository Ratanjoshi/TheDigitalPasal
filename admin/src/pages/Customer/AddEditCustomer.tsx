import Input from "@/components/Input";
import { CustomerSchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { handleError, handleResponse } from "@/utils/responseHandler";
import Button from "@/components/Button";
import { z } from "zod";
import useTranslation from "@/locale/useTranslation";
import { CUSTOMER_LIST_ROUTE } from "@/routes/routeNames";

import {
  useCreateApiMutation,
  useGetApiQuery,
  useUpdateApiMutation,
} from "@/redux/services/crudApi";
import { CUSTOMER_URL } from "@/constants/apiUrlConstants";
import PageTitle from "@/components/PageTitle";
import { useEffect } from "react";

type CustomerFormType = z.infer<typeof CustomerSchema>;

interface Props {
  isComponent?: boolean;
  closeModal?: () => void;
}

export default function AddEditCustomer({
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
  } = useForm<CustomerFormType>({
    resolver: zodResolver(CustomerSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      mobileNo: "",
    },
  });

  const [createUser, { isLoading: creatingUser }] = useCreateApiMutation();
  const [updateUser, { isLoading: updatingUser }] = useUpdateApiMutation();

  const { data: customerData } = useGetApiQuery(
    { url: `${CUSTOMER_URL}${id}` },
    {
      skip: !isEditMode,
    },
  );

  const handleSuccess = () => {
    if (isComponent) {
      closeModal();
    } else {
      navigate(CUSTOMER_LIST_ROUTE);
    }
  };

  const onSubmit = async (data: CustomerFormType) => {
    const lastName = data.lastName?.trim();
    const email = data.email?.trim();

    const body = {
      firstName: data.firstName.trim(),
      mobileNo: data.mobileNo.replace(/\D/g, ""),
      ...(lastName ? { lastName } : { lastName: null }),
      ...(email ? { email } : { email: null }),
    };

    try {
      const response = isEditMode
        ? await updateUser({
            url: `${CUSTOMER_URL}${id}`,
            body,
          }).unwrap()
        : await createUser({
            url: `${CUSTOMER_URL}create`,
            body,
          }).unwrap();

      handleResponse({
        res: response,
        onSuccess: handleSuccess,
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  useEffect(() => {
    if (isEditMode && customerData?.data) {
      reset({
        firstName: customerData.data.firstName || "",
        lastName: customerData.data.lastName || "",
        email: customerData.data.email || "",
        mobileNo: String(customerData.data.mobileNo ?? "")
          .replace(/\D/g, "")
          .slice(0, 10),
      });
    }
  }, [customerData, isEditMode, reset]);

  return (
    <>
      {!isComponent && (
        <PageTitle
          title={isEditMode ? "Edit Customer" : "Add Customer"}
          isBack
        />
      )}
      <form
        className={`mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-x-4 lg:gap-y-4 ${
          isComponent ? "" : "form-container"
        }`}
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="First Name"
          placeholder="Enter First Name"
          className="w-full"
          isRequired
          {...register("firstName")}
          error={errors.firstName?.message}
        />
        <Input
          label="Last Name"
          placeholder="Enter Last Name"
          className="w-full"
          {...register("lastName")}
          error={errors.lastName?.message}
        />
        <Input
          label="Email"
          type="email"
          placeholder="Enter Email (optional)"
          className="w-full"
          {...register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Mobile Number"
          placeholder="10-digit mobile number"
          className="w-full"
          isRequired
          digitsOnly
          {...register("mobileNo")}
          error={errors.mobileNo?.message}
        />

        <div className="flex justify-start lg:col-span-2">
          <Button
            type="submit"
            className="submit-button w-[5rem]"
            disabled={isSubmitting || creatingUser || updatingUser}
          >
            <div className="flex justify-center items-center gap-[0.5rem] text-white ">
              {translate("Submit")}
            </div>
          </Button>
        </div>
      </form>
    </>
  );
}
