import React, { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import Modal from "@/components/Modal";
import { useGetApiQuery as useGetAccounts } from "@/redux/services/crudApi";
import Select from "@/components/Select";
import Input from "@/components/Input";
import TextArea from "@/components/TextArea";
import { useCreateTransactionMutation } from "@/redux/services/transaction";
import { handleError, handleResponse } from "@/utils/responseHandler";
import Spinner from "@/components/Spinner";
import { buildQueryString } from "@/utils/generalHelper";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "deposit" | "withdraw";
  onSuccess: () => void;
}

interface TransactionFormData {
  accountId: string;
  amount: number | undefined;
  remarks: string;
}

const initialValues: TransactionFormData = {
  accountId: "",
  amount: undefined,
  remarks: "",
};

const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  type,
  onSuccess,
}) => {
  const [createTransaction, { isLoading }] = useCreateTransactionMutation();
  const isDeposit = type === "deposit";
  const title = isDeposit ? "Deposit Transaction" : "Withdraw Transaction";
  const amountLabel = isDeposit ? "Deposit Amount" : "Withdrawal Amount";
  const amountPlaceholder = isDeposit
    ? "Enter deposit amount"
    : "Enter withdrawal amount";
  const remarksPlaceholder = isDeposit
    ? "Reason for deposit (optional)"
    : "Reason for withdrawal (optional)";
  const submitLabel = isDeposit ? "Create Deposit" : "Create Withdraw";

  const url = buildQueryString("account/list", { page: 1, limit: 100 });
  const { data: accountsResponse } = useGetAccounts({ url });
  const accounts = accountsResponse?.data?.data || [];

  const accountOptions = useMemo(
    () =>
      accounts.map(
        (account: {
          id: number;
          name: string;
          accountType: string;
          currentBalance?: number;
        }) => ({
          label:
            account.currentBalance != null
              ? `${account.name} (${account.accountType}) — Bal: ${account.currentBalance}`
              : `${account.name} (${account.accountType})`,
          value: String(account.id),
        }),
      ),
    [accounts],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransactionFormData>({
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (isOpen) {
      reset(initialValues);
    }
  }, [isOpen, reset]);

  const handleClose = () => {
    reset(initialValues);
    onClose();
  };

  const handleFormSubmit = async (data: TransactionFormData) => {
    try {
      const payload = {
        accountId: Number(data.accountId),
        type,
        amount: Number(data.amount),
        remarks: data.remarks,
      };

      const response = await createTransaction(payload).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          onSuccess();
          handleClose();
        },
      });
    } catch (error) {
      handleError({ error: error });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      size="small"
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="transaction-form"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primaryColor/90 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Spinner />
                Creating...
              </>
            ) : (
              submitLabel
            )}
          </button>
        </div>
      }
    >
      <form
        id="transaction-form"
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-4"
        autoComplete="off"
      >
        <Controller
          name="accountId"
          control={control}
          rules={{ required: "Account is required" }}
          render={({ field }) => (
            <Select
              label="Account"
              options={accountOptions}
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(String(value))}
              onBlur={field.onBlur}
              name={field.name}
              error={errors?.accountId?.message}
              isRequired
            />
          )}
        />

        <Input
          label={amountLabel}
          type="number"
          step={0.01}
          placeholder={amountPlaceholder}
          {...register("amount", {
            setValueAs: (value) =>
              value === "" || value === null || value === undefined
                ? undefined
                : Number(value),
            required: "Amount is required",
            validate: (value) =>
              (typeof value === "number" &&
                !Number.isNaN(value) &&
                value > 0) ||
              "Enter a valid amount greater than 0",
          })}
          error={errors?.amount?.message as string}
          isRequired
        />

        <TextArea
          label="Remarks"
          placeholder={remarksPlaceholder}
          rows={3}
          {...register("remarks")}
          error={errors?.remarks?.message as string}
        />
      </form>
    </Modal>
  );
};

export default TransactionModal;
