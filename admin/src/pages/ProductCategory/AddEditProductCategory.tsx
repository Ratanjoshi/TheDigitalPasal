import Input from "@/components/Input";
import { ProductCategorySchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { stripEmptyDescription } from "@/utils/optionalDescription";
import { z } from "zod";
import useTranslation from "@/locale/useTranslation";
import { PRODUCT_CATEGORY_LIST_ROUTE } from "@/routes/routeNames";
import { useEffect } from "react";
import {
  useCreateProductCategoryMutation,
  useGetProductCategoryByIdQuery,
  useUpdateProductCategoryByIdMutation,
} from "@/redux/services/productCategory";
import PageTitle from "@/components/PageTitle";
import TextArea from "@/components/TextArea";
import { Loader2 } from "lucide-react";

type ProductCategoryFormType = z.infer<typeof ProductCategorySchema>;

interface Props {
  isComponent?: boolean;
  closeModal?: () => void;
}

const btnPrimary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg bg-primaryColor text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity";
const btnSecondary =
  "inline-flex items-center justify-center h-10 px-5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors";

export default function AddEditProductCategory({
  isComponent = false,
  closeModal = () => {},
}: Props) {
  const translate = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductCategoryFormType>({
    resolver: zodResolver(ProductCategorySchema),
  });

  const isEditing = Boolean(id);

  const { data: productCategory, isSuccess: success } =
    useGetProductCategoryByIdQuery(id, {
      skip: id === null || id === undefined,
    });

  const [createDepartment] = useCreateProductCategoryMutation();
  const [updateDepartment] = useUpdateProductCategoryByIdMutation();

  useEffect(() => {
    reset(productCategory?.data);
  }, [success]);

  const handleSuccess = () => {
    if (isComponent) {
      closeModal();
    } else {
      navigate(PRODUCT_CATEGORY_LIST_ROUTE);
    }
  };

  const onSubmit = async (data: ProductCategoryFormType) => {
    const body = stripEmptyDescription({ ...data });

    try {
      const response = id
        ? await updateDepartment({ body, id }).unwrap()
        : await createDepartment(body).unwrap();
      handleResponse({
        res: response,
        onSuccess: handleSuccess,
      });
    } catch (error) {
      handleError({ error, setError });
    }
  };

  const fields = (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <Input
        label="Name"
        placeholder="Enter category name"
        {...register("name")}
        error={errors.name?.message}
        isRequired
      />
      <TextArea
        label="Description"
        rows={isComponent ? 3 : 4}
        placeholder="Add an optional description for this category"
        {...register("description")}
        error={errors.description?.message}
      />
    </div>
  );

  const submitLabel = isEditing
    ? translate("Update category")
    : translate("Save category");

  if (isComponent) {
    return (
      <form className="mt-1 sm:mt-2" onSubmit={handleSubmit(onSubmit)}>
        {fields}
        <div className="mt-4 sm:mt-6 flex justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={closeModal}
            className={btnSecondary}
          >
            {translate("Cancel")}
          </button>
          <button type="submit" disabled={isSubmitting} className={btnPrimary}>
            {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {submitLabel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      <PageTitle
        title={isEditing ? "Edit Product Category" : "Add Product Category"}
        isBack={true}
      />
      <form className="w-full mt-4" onSubmit={handleSubmit(onSubmit)}>
        <div className=" w-full max-w-2xl bg-white rounded-xl border border-gray-200 shadow-sm">
          <section className="p-6 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">
              Category details
            </h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Give your category a clear name and an optional description.
            </p>
            {fields}
          </section>

          <div className="px-6 py-4 flex flex-row justify-start gap-3 bg-gray-50 rounded-b-xl">
            <button type="submit" disabled={isSubmitting} className={btnPrimary}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {submitLabel}
            </button>
            <button
              type="button"
              onClick={() => navigate(PRODUCT_CATEGORY_LIST_ROUTE)}
              className={btnSecondary}
            >
              {translate("Cancel")}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
