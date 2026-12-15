import { FieldValues, UseFormSetError } from "react-hook-form";
import Toast from "../components/Toast";

interface HandleResponseParams {
  res: any;
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: () => void;
}

interface HandleErrorParams {
  error: any;
  setError?: UseFormSetError<any>;
  defaultMessage?: string;
}

export const handleResponse = ({
  res,
  successMessage = "Successful",
  errorMessage = "Something Went Wrong",
  onSuccess,
}: HandleResponseParams) => {
  if (res?.success) {
    Toast(res?.msg || successMessage, "success");
    if (onSuccess) {
      onSuccess();
    }
  } else {
    Toast(res?.msg || errorMessage, "error");
  }
};

export const handleError = ({
  error,
  setError,
  defaultMessage = "Something Went Wrong",
}: HandleErrorParams) => {
  const fieldErrors = error?.data?.errors;
  if (setError && fieldErrors && typeof fieldErrors === "object") {
    Object.keys(fieldErrors).forEach((field) => {
      const errorMessage = fieldErrors[field];
      const message = Array.isArray(errorMessage)
        ? errorMessage[0]
        : errorMessage;
      if (typeof message === "string" && message.trim()) {
        setError(field as any, {
          type: "server",
          message,
        });
      }
    });
  }

  const firstFieldMessage =
    fieldErrors && typeof fieldErrors === "object"
      ? Object.values(fieldErrors)
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .find((value) => typeof value === "string" && value.trim())
      : null;

  if (typeof firstFieldMessage === "string") {
    Toast(firstFieldMessage, "error");
  } else if (error?.data?.msg) {
    Toast(error?.data?.msg || defaultMessage, "error");
  } else {
    Toast(error?.data?.message || defaultMessage, "error");
  }
};
