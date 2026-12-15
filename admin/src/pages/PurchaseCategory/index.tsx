import React, { useEffect, useMemo, useState } from "react";
import PageTitle from "@/components/PageTitle";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import usePagination from "@/hooks/usePagination";
import { PaginationType } from "@/types/commonTypes";
import useTranslation from "@/locale/useTranslation";
import { PURCHASE_CATEGORY_ADD_ROUTE } from "@/routes/routeNames";
import { useNavigate } from "react-router-dom";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { buildQueryString } from "@/utils/generalHelper";
import { useDeleteApiMutation, useGetApiQuery } from "@/redux/services/crudApi";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { PURCHASE_CATEGORY_URL } from "@/constants/apiUrlConstants";
import PageFilterWrapper from "@/components/PageFilterWrapper";
import PageFilterSample from "@/components/PageFilterSample";
import { FilterInput } from "@/components/Input/filterInput";
import { useForm } from "react-hook-form";
import { Search } from "lucide-react";

const PurchaseCategory: React.FC = () => {
  const translate = useTranslation();
  const navigate = useNavigate();
  const [deleteModelOpen, setDeleteModelOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { name: "" },
  });

  const filterFields = useMemo(
    () => [
      {
        name: "name",
        label: "Category Name",
        Component: FilterInput,
        control,
        icon: <Search className="w-4 h-4" />,
      },
    ],
    [control],
  );

  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });

  const applyFilters = (data: Record<string, string> = {}) => {
    const next: Record<string, string> = {};
    const name = data?.name?.trim();
    if (name) next.name = name;
    setFilters(next);
    handlePagination({ page: 1 });
  };

  const handleClearFilters = () => {
    reset({ name: "" });
  };

  const { Component } = PageFilterSample(
    filterFields,
    handleSubmit,
    applyFilters,
    handleClearFilters,
  );

  const url = useMemo(
    () =>
      buildQueryString("purchase-category/list", {
        page: query.page,
        limit: query.limit,
        search: filters,
      }),
    [filters, query.page, query.limit],
  );

  const {
    data: apiData,
    isSuccess: success,
    refetch,
  } = useGetApiQuery(
    { url },
    { refetchOnMountOrArgChange: true },
  );
  const [deleteApi] = useDeleteApiMutation();

  useEffect(() => {
    handlePagination({ page: 1 });
  }, [filters.name]);

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setDeleteModelOpen(true);
  };

  const handleDelete = async () => {
    try {
      const res = await deleteApi(
        `${PURCHASE_CATEGORY_URL}${deleteId}`,
      ).unwrap();
      handleResponse({
        res: {
          success: true,
          msg: res?.message || "Purchase category deleted successfully.",
        },
        onSuccess: () => refetch(),
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setDeleteModelOpen(false);
      setDeleteId(null);
    }
  };

  const rows: any[] = success ? (apiData?.data?.data ?? []) : [];

  const pagination: PaginationType = {
    page: apiData?.data?.total === 0 ? 0 : apiData?.data?.page,
    limit: apiData?.data?.limit,
    total: apiData?.data?.total,
    totalPages: apiData?.data?.totalPages,
  };

  const headers = [
    "Purchase Category Title",
    "Purchase Category Description",
    "Action",
  ];

  const handleNewUser = (id: number | null) => {
    id === null
      ? navigate(PURCHASE_CATEGORY_ADD_ROUTE)
      : navigate(`${PURCHASE_CATEGORY_ADD_ROUTE}${id}`);
  };

  const data = rows.map((r: any) => [
    r.name,
    r.description,
    <div key={r.id} className="inline-flex items-center justify-center gap-2">
      <MdEditSquare
        size={18}
        className="shrink-0 cursor-pointer text-[#0090DD] hover:text-blue-800"
        onClick={() => handleNewUser(r.id)}
        title="Edit Purchase Category"
      />
      <DeleteButton onClick={() => handleDeleteTrigger(r.id)} />
    </div>,
  ]);

  return (
    <>
      <PageTitle title="Purchase Category" />
      <PageHeader
        hasAddButton={true}
        newButtonText={translate("Add New Purchase Category")}
        handleNewButton={() => handleNewUser(null)}
        hasReloadButton={false}
        hasSubText={false}
      />
      <PageFilterWrapper title="Purchase Category Filters">
        {Component}
      </PageFilterWrapper>
      <Table
        data={data}
        headers={headers}
        handlePagination={handlePagination}
        pagination={pagination}
      />
      <DeleteConfirmModal
        open={deleteModelOpen}
        onOpenChange={setDeleteModelOpen}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default PurchaseCategory;
