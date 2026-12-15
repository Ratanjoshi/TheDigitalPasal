import React, { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "@/components/Modal";
import Input from "@/components/Input";
import Select from "@/components/Select";
import TextArea from "@/components/TextArea";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { useCreateTransferMutation } from "@/redux/services/transfer";
import { buildQueryString } from "@/utils/generalHelper";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store/store";
import { handleError, handleResponse } from "@/utils/responseHandler";
import TransferSchema from "./transferschema";
import Spinner from "@/components/Spinner";

type TransferFormType = z.infer<typeof TransferSchema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const initialValues: TransferFormType = {
  fromAccountId: "",
  toAccountId: "",
  amount: undefined as unknown as number,
  remarks: "",
};

const TransferModel: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const userId = useSelector((state: RootState) => state.auth.id);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormType>({
    resolver: zodResolver(TransferSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (isOpen) {
      reset(initialValues);
    }
  }, [isOpen, reset]);

  const url = buildQueryString("account/list", { page: 1, limit: 100 });
  const { data: accountsData } = useGetApiQuery({ url });
  const accounts = accountsData?.data?.data || [];

  const accountOptions = useMemo(
    () =>
      accounts.map((acc: { id: number; name: string; accountType: string; currentBalance: number }) => ({
        value: String(acc.id),
        label: `${acc.name} (${acc.accountType}) — Bal: ${acc.currentBalance}`,
      })),
    [accounts],
  );

  const [createTransfer, { isLoading }] = useCreateTransferMutation();
  const busy = isSubmitting || isLoading;

  const handleClose = () => {
    reset(initialValues);
    onClose();
  };

  const onSubmit = async (data: TransferFormType) => {
    try {
      if (!userId) throw new Error("User not identified");
      const payload = {
        fromAccountId: Number(data.fromAccountId),
        toAccountId: Number(data.toAccountId),
        userId: Number(userId),
        amount: Number(data.amount),
        remarks: data.remarks,
      };
      const res = await createTransfer(payload).unwrap();
      handleResponse({ res, onSuccess: () => onSuccess?.() });
      handleClose();
    } catch (error) {
      handleError({ error });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Transfer"
      size="small"
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="transfer-form"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primaryColor/90 disabled:opacity-60"
          >
            {busy ? (
              <>
                <Spinner />
                Processing...
              </>
            ) : (
              "Transfer"
            )}
          </button>
        </div>
      }
    >
      <form
        id="transfer-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        autoComplete="off"
      >
        <Controller
          name="fromAccountId"
          control={control}
          render={({ field }) => (
            <Select
              label="From Account"
              options={accountOptions}
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(String(value))}
              onBlur={field.onBlur}
              name={field.name}
              error={errors.fromAccountId?.message}
              isRequired
            />
          )}
        />

        <Controller
          name="toAccountId"
          control={control}
          render={({ field }) => (
            <Select
              label="To Account"
              options={accountOptions}
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(String(value))}
              onBlur={field.onBlur}
              name={field.name}
              error={errors.toAccountId?.message}
              isRequired
            />
          )}
        />

        <Input
          label="Amount"
          type="number"
          step="0.01"
          placeholder="Enter amount"
          {...register("amount", {
            setValueAs: (value) =>
              value === "" || value === null || value === undefined
                ? undefined
                : Number(value),
          })}
          error={errors.amount?.message}
          isRequired
        />

        <TextArea
          label="Remarks"
          placeholder="Reason for transfer"
          rows={3}
          {...register("remarks")}
          error={errors.remarks?.message}
          isRequired
        />
      </form>
    </Modal>
  );
};

export default TransferModel;
