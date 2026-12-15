import React from "react";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import PageTitle from "@/components/PageTitle";
import Table from "@/components/Table";
import { PaginationType } from "@/types/commonTypes";
import usePagination from "@/hooks/usePagination";
import { useNavigate } from "react-router-dom";
import { BANK_ADD_ROUTE } from "@/routes/routeNames";
import { CurrencySign } from "@/constants";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import PageFilterWrapper from "@/components/PageFilterWrapper";
import PageFilterSample from "@/components/PageFilterSample";
import { FilterInput } from "@/components/Input/filterInput";
import { FilterSelect } from "@/components/Select/FilterSelect";
import { buildQueryString } from "@/utils/generalHelper";
import {
  useGetApiQuery,
  usePatchApiMutation,
  useDeleteApiMutation,
} from "@/redux/services/crudApi";
import Spinner from "@/components/Spinner";
import Button from "@/components/Button";
import { BiTransfer } from "react-icons/bi";
import { ACCOUNT_URL } from "@/constants/apiUrlConstants";
import { handleError, handleResponse } from "@/utils/responseHandler";
import TransferModel from "./TransferModel";
import { AccountFilterSchema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";

const Account: React.FC = () => {
  const navigate = useNavigate();
  // delete supported
  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });
  const [patchApi] = usePatchApiMutation();
  const [deleteAccount] = useDeleteApiMutation();
  const [deleteModelOpen, setDeleteModelOpen] = React.useState<boolean>(false);
  const [deleteId, setDeleteId] = React.useState<number | null>(null);

  const handleNewBank = (id: number | null) => {
    id === null ? navigate(BANK_ADD_ROUTE) : navigate(`${BANK_ADD_ROUTE}${id}`);
  };

  const handleToggleStatus = async (id: number) => {
    try {
      const res = await patchApi({
        url: `${ACCOUNT_URL}${id}/status`,
        body: {},
      }).unwrap();
      handleResponse({ res, onSuccess: () => refetch() });
    } catch (error) {
      handleError({ error });
    }
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setDeleteModelOpen(true);
  };

  const handleDelete = async () => {
    try {
      const res = await deleteAccount(`${ACCOUNT_URL}${deleteId}`).unwrap();
      handleResponse({ res, onSuccess: () => refetch() });
    } catch (error) {
      handleError({ error });
    } finally {
      setDeleteModelOpen(false);
    }
  };

  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(AccountFilterSchema),
    defaultValues: {
      name: "",
      accountType: "",
    },
  });
  const [filters, setFilters] = useState<Record<string, any>>({});

  const AccountTypeFilter: React.FC<{
    value?: string;
    onChange?: (value: string | number) => void;
  }> = ({ value, onChange }) => (
    <FilterSelect
      label="Account Type"
      value={value ?? ""}
      handleChange={(next) => onChange?.(next)}
      options={[
        { label: "Any", value: "" },
        { label: "Cash", value: "cash" },
        { label: "Bank", value: "bank" },
        { label: "Wallet", value: "wallet" },
      ]}
    />
  );

  const filterField = useMemo(
    () => [
      {
        name: "name",
        label: "Account Name",
        Component: FilterInput,
        control,
      },
      {
        name: "accountType",
        label: "Account Type",
        Component: AccountTypeFilter,
        control,
        className: "lg:col-start-4",
      },
    ],
    [control],
  );

  const applyFilters = (qs: Record<string, any> = {}) => {
    setFilters(
      Object.fromEntries(
        Object.entries(qs).filter(
          ([_, v]) => v !== undefined && v !== null && v !== "",
        ),
      ),
    );
    handlePagination({ page: 1 });
  };

  const { Component } = PageFilterSample(
    filterField,
    handleSubmit,
    applyFilters,
    () => {
      reset({
        name: "",
        accountType: "",
      });
    },
  );

  const url = useMemo(
    () =>
      buildQueryString("account/list", {
        page: query.page,
        limit: query.limit,
        search: filters,
      }),
    [filters, query.page, query.limit],
  );

  const {
    data: allAccount,
    isSuccess: success,
    refetch,
    isFetching,
  } = useGetApiQuery({ url }, { refetchOnMountOrArgChange: true });

  const pagination: PaginationType = {
    page: allAccount?.data?.page,
    limit: allAccount?.data?.limit,
    total: allAccount?.data?.total,
    totalPages: allAccount?.data?.totalPages,
  };

  const headers = [
    "S.N",
    "Name",
    "Type",
    "Balance",
    "Status",
    "Actions",
  ];

  const [transferOpen, setTransferOpen] = useState<boolean>(false);

  const data =
    success && allAccount?.data?.data
      ? (allAccount?.data?.data as any[]).map((row: any, idx: number) => {
          const sn =
            (allAccount?.data?.page - 1) * (allAccount?.data?.limit || 10) +
            idx +
            1;
          return [
            sn,
            row?.isDefault ? (
              <span className="inline-flex items-center gap-2">
                {row?.name || "-"}
                <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-primaryColor/10 text-primaryColor border border-primaryColor/20">
                  Primary
                </span>
              </span>
            ) : (
              row?.name || "-"
            ),
            row?.accountType || "-",
            row?.currentBalance != null
              ? `${CurrencySign}${Number(row.currentBalance)}`
              : "-",
            row?.status || "-",
            <div
              className="inline-flex items-center justify-center gap-2"
              key={`actions-${row?.id || idx}`}
            >
              <MdEditSquare
                size={18}
                title="Edit Account"
                className="shrink-0 cursor-pointer text-[#0090DD] transition-opacity hover:text-blue-800 hover:opacity-80"
                onClick={() => handleNewBank(row?.id || idx)}
              />
              <button
                type="button"
                className={`px-2 py-1 text-xs rounded border shrink-0 ${
                  row?.isDefault
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-gray-50"
                }`}
                onClick={() =>
                  !row?.isDefault && handleToggleStatus(row?.id)
                }
                title={
                  row?.isDefault
                    ? "Primary account cannot be deactivated"
                    : "Toggle Status"
                }
                disabled={row?.isDefault}
              >
                {row?.status === "active" ? "Deactivate" : "Activate"}
              </button>
              <DeleteButton
                onClick={() => handleDeleteTrigger(row?.id || idx)}
              />
            </div>,
          ];
        })
      : [];

  return (
    <>
      <PageTitle title="Cash & Banks" />
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2 sm:mb-[1.25rem] sm:gap-3">
        <Button
          className="page-action-btn bg-primaryColor text-white hover:opacity-90"
          handleClick={() => handleNewBank(null)}
        >
          Add Account
        </Button>
        <Button
          className="page-action-btn bg-[#36a77d] text-white hover:bg-[#2f916c]"
          handleClick={() => setTransferOpen(true)}
        >
          <BiTransfer size={18} />
          Transfer
        </Button>
      </div>
      <PageFilterWrapper title="Bank Filters">{Component}</PageFilterWrapper>
      {isFetching ? (
        <Spinner className="flex justify-center items-center h-full" />
      ) : (
        <Table
          headers={headers}
          data={data}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      )}
      <TransferModel
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        onSuccess={() => {
          setTransferOpen(false);
          refetch();
        }}
      />
      <DeleteConfirmModal
        open={deleteModelOpen}
        onOpenChange={setDeleteModelOpen}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default Account;
