import { z } from "zod";
import { RoleSchema } from "./schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateRoleMutation } from "@/redux/services/role";
import { handleError, handleResponse } from "@/utils/responseHandler";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useEffect } from "react";
import TextArea from "@/components/TextArea";
import useTranslation from "@/locale/useTranslation";

type RoleFormType = z.infer<typeof RoleSchema>;

type AddRoleFormPropType = {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function AddRoleForm({
  isOpen,
  setIsOpen,
}: Readonly<AddRoleFormPropType>) {
  const translate = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RoleFormType>({
    resolver: zodResolver(RoleSchema),
  });

  useEffect(() => {
    reset({ title: "", description: "" });
  }, [isOpen, reset]);

  const [createRole] = useCreateRoleMutation();

  const handleCloseDrawer = () => {
    setIsOpen(false);
  };

  const onSubmit = async (data: RoleFormType) => {
    const body = { ...data, roleType: "admin" };
    try {
      const response = await createRole(body).unwrap();
      handleResponse({
        res: response,
        onSuccess: handleCloseDrawer,
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-100 pr-10 pb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {translate("Add Role")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {translate("Create a new role for your team")}
        </p>
      </div>

      <form
        className="mt-6 flex flex-1 flex-col gap-6"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="Title"
          placeholder="Role Title"
          type="text"
          {...register("title")}
          error={errors.title?.message}
        />
        <TextArea
          label={<>{translate("Description")}</>}
          {...register("description")}
          error={errors?.description?.message}
        />

        <div className="mt-auto flex justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="inline-flex h-10 items-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            {translate("Cancel")}
          </button>
          <Button type="submit" className="submit-button">
            <div className="flex items-center justify-center gap-2">
              {translate("Submit")}
            </div>
          </Button>
        </div>
      </form>
    </div>
  );
}
