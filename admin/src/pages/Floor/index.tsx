import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import Drawer from "@/components/Drawer";
import PageHeader from "@/components/PageHeader";
import PageTitle from "@/components/PageTitle";
import Table from "@/components/Table";
import { FLOOR_URL } from "@/constants/apiUrlConstants";
import usePagination from "@/hooks/usePagination";
import {
  useDeleteApiMutation,
  useGetApiQuery,
  usePatchApiMutation,
} from "@/redux/services/crudApi";
import { checkAccess } from "@/utils/accessHelper";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useState } from "react";
import { FaEye } from "react-icons/fa";
import ViewFloor from "./ViewFloor";
import Spinner from "@/components/Spinner";
import { FLOOR_ADD_ROUTE } from "@/routes/routeNames";
import { useNavigate } from "react-router-dom";
import { MdEditSquare } from "react-icons/md";

interface FloorResponseType {
  id: number;
  floorNo: string;
  name: string;
  description: string;
  isActive: boolean;
}

export default function Floor() {
  const accessList = checkAccess("Floor");
  const [patchApi] = usePatchApiMutation();
  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });

  const [open, setOpen] = useState<boolean>(false);
  const [deleteId, setDeletedId] = useState<number | null>(null);

  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [drawerId, setOpenDrawerId] = useState<number | null>(null);

  const navigate = useNavigate();

  const {
    data: allFloor,
    isSuccess: success,
    isLoading: loading,
    refetch,
  } = useGetApiQuery({ url: `${FLOOR_URL}list`, ...query });
  const [deleteFloor] = useDeleteApiMutation();

  const handleReload = () => {
    refetch();
  };

  const handleDrawerOpen = (id: number) => {
    setOpenDrawerId(id);
    setOpenDrawer(true);
  };

  const handleNewButton = (id: number | null) => {
    id === null
      ? navigate(FLOOR_ADD_ROUTE)
      : navigate(`${FLOOR_ADD_ROUTE}${id}`);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeletedId(id);
    setOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteFloor(`${FLOOR_URL}${deleteId}`).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          refetch();
        },
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpen(false);
    }
  };

  const handleFloorStatus = async (id: number, isActive: boolean) => {
    try {
      const res = await patchApi({
        url: `${FLOOR_URL}${id}`,
        body: { status: isActive ? "inactive" : "active" },
      }).unwrap();
      handleResponse({
        res,
        onSuccess: () => {
          refetch();
        },
      });
    } catch (error) {
      handleError({ error });
    }
  };

  const pagination = {
    page: allFloor?.data?.total === 0 ? 0 : allFloor?.data?.page,
    limit: allFloor?.data?.limit,
    total: allFloor?.data?.total,
    totalPages: allFloor?.data?.totalPages,
  };

  const tableHeaders = [
    "Floor No",
    "Name",
    "Status",
    (accessList.includes("edit") || accessList.includes("delete")) && "Actions",
  ].filter(Boolean);

  const tableData =
    success && allFloor?.data?.data
      ? allFloor?.data?.data.map(
          ({ id, floorNo, name, isActive }: FloorResponseType) => [
            floorNo,
            name,
            <span
              key={`status-${id}`}
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                isActive
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {isActive ? "Active" : "Inactive"}
            </span>,
            <div
              key={id}
              className="inline-flex items-center justify-center gap-2"
            >
              {accessList.includes("view") && (
                <FaEye
                  size={18}
                  title="View Floor"
                  className="shrink-0 cursor-pointer text-[#0090DD] transition-opacity hover:text-blue-800 hover:opacity-80"
                  onClick={() => handleDrawerOpen(id)}
                />
              )}
              {accessList.includes("edit") && (
                <MdEditSquare
                  size={18}
                  title="Edit Floor"
                  className="shrink-0 cursor-pointer text-[#0090DD] transition-opacity hover:text-blue-800 hover:opacity-80"
                  onClick={() => handleNewButton(id)}
                />
              )}
              {accessList.includes("delete") && (
                <DeleteButton onClick={() => handleDeleteTrigger(id)} />
              )}
              <button
                type="button"
                className="shrink-0 rounded border px-2 py-1 text-xs"
                onClick={() => handleFloorStatus(id, isActive)}
              >
                {isActive ? "Inactive" : "Active"}
              </button>
            </div>,
          ],
        )
      : [];

  if (loading) {
    return <Spinner className="flex justify-center items-center h-full" />;
  }

  return (
    <>
      <PageTitle title="Floor Management" />
      <PageHeader
        hasAddButton={true}
        newButtonText="Add New Floor"
        handleNewButton={() => handleNewButton(null)}
        handleReloadButton={handleReload}
        hasSubText={false}
      />
      {accessList.includes("view") ? (
        <Table
          isSN
          headers={tableHeaders}
          data={tableData}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      ) : (
        <p>You don't have Permission to view this table</p>
      )}
      <Drawer
        isOpen={openDrawer}
        setIsOpen={setOpenDrawer}
        width="w-full lg:w-[30%]"
      >
        <ViewFloor id={drawerId} />
      </Drawer>
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </>
  );
}
