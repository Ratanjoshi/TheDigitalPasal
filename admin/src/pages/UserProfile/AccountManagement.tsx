import { useForm } from "react-hook-form";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { z } from "zod";
import { SecuritySchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useChangePasswordMutation } from "@/redux/services/authentication";
import { handleError, handleResponse } from "@/utils/responseHandler";
import useTranslation from "@/locale/useTranslation";
import { trimFormData } from "@/utils/validationHelper";

type AccountManagementFormType = z.infer<typeof SecuritySchema>;

export default function AccountManagement() {
  const translate = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AccountManagementFormType>({
    resolver: zodResolver(SecuritySchema),
  });

  const [changePassword] = useChangePasswordMutation();

  const onSubmit = async (data: any) => {
    const trimmedData = trimFormData(data);
    const body = { ...trimmedData };
    delete body.confirmPassword;
    try {
      const response = await changePassword(body).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {},
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  return (
    <div className="flex min-w-0 flex-col">
      <h3 className="self-start text-xl font-semibold text-primaryColor sm:text-2xl">
        {translate("Account Management")}
      </h3>
      <form
        className="mt-6 space-y-6 sm:mt-8 sm:max-w-md"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="New Password"
          placeholder="******"
          className="w-full"
          {...register("newPassword")}
          error={errors?.newPassword?.message}
        />
        <Input
          label="Confirm Password"
          placeholder="******"
          className="w-full"
          {...register("confirmPassword")}
          error={errors?.confirmPassword?.message}
        />
        <Button type="submit" className="submit-button w-full sm:w-auto">
          <p className="text-white">{translate("Change Password")}</p>
        </Button>
      </form>
    </div>
  );
}
