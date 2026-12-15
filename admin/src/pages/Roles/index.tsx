import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import Drawer from "@/components/Drawer";
import {
  useDeleteRoleMutation,
  useGetRoleQuery,
} from "../../redux/services/role";
import { MdEditSquare } from "react-icons/md";
import Table from "@/components/Table";
import moment from "moment";
import AddRoleForm from "./AddRoleForm";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { useNavigate } from "react-router-dom";
import EditRoles from "./EditRoles";
import { checkAccess } from "@/utils/accessHelper";
import useTranslation from "@/locale/useTranslation";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import { PaginationType } from "@/types/commonTypes";
import { ROLE_LIST_ROUTE } from "@/routes/routeNames";
import { ViewType } from "../Users";
import { FaCircleCheck } from "react-icons/fa6";
import { FaCircleXmark } from "react-icons/fa6";
import Spinner from "@/components/Spinner";

export default function Roles() {
  const translate = useTranslation();
  const navigate = useNavigate();
  const accessList = checkAccess("Roles");

  // for query
  const [query, setQuery] = useState({ page: 1, limit: 10 });

  const [viewType, setViewType] = useState<ViewType>("list");

  // Defining States
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [drawerType, setDrawerType] = useState<string>("");
  const [editId, setEditId] = useState<number | null>(null);

  // For Delete
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [open, setOpen] = useState<boolean>(false);

  // Api Initialization
  const {
    data: allRoles,
    isSuccess: success,
    isLoading: loading,
    refetch,
  } = useGetRoleQuery(query);
  const [deleteRole] = useDeleteRoleMutation();

  // Functions
  const handleNewRole = () => {
    setDrawerType("add");
    setIsOpen(true);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleEditRole = (id: number) => {
    setEditId(id);
    setDrawerType("edit");
    setIsOpen(true);
  };
  const handleReload = () => {
    refetch();
  };

  const toggleViewType = (type: ViewType) => {
    setViewType(type);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteRole(deleteId).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          navigate(ROLE_LIST_ROUTE);
        },
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpen(false);
    }
  };

  const pagination = {
    page: allRoles?.data?.total === 0 ? 0 : allRoles?.data?.page,
    limit: allRoles?.data?.limit,
    total: allRoles?.data?.total,
    totalPages: allRoles?.data?.totalPages,
  };

  const handlePagination = (pagination: PaginationType) => {
    setQuery((prev) => ({
      ...prev,
      ...pagination,
    }));
    refetch();
  };

  // Content of the table
  const tableData =
    success && allRoles?.data?.data
      ? allRoles.data.data.map(({ id, title, updatedAt, isActive }) => [
          title,
          updatedAt ? moment(updatedAt).format("DD MMM, YYYY") : "",
          isActive ? (
            <FaCircleCheck
              className="inline-block text-[#0090dd]"
              aria-label="Active"
              role="img"
            />
          ) : (
            <FaCircleXmark
              className="inline-block text-red-500"
              aria-label="Inactive"
              role="img"
            />
          ),
          <div
            key={id}
            className="inline-flex items-center justify-center gap-2"
          >
            {accessList.includes("edit") && (
              <button
                type="button"
                aria-label="Edit role"
                title="Edit Role"
                className="inline-flex shrink-0 items-center justify-center rounded-md p-0.5 transition hover:bg-blue-50"
                onClick={() => handleEditRole(id)}
              >
                <MdEditSquare
                  size={18}
                  aria-hidden="true"
                  className="cursor-pointer text-[#0090DD] transition-opacity hover:text-blue-800 hover:opacity-80"
                />
              </button>
            )}
            {accessList.includes("delete") && (
              <DeleteButton onClick={() => handleDeleteTrigger(id)} />
            )}
          </div>,
        ])
      : [];

  if (loading) {
    return <Spinner className="flex justify-center items-center h-full" />;
  }
  return (
    <>
      <PageHeader
        hasViewType
        viewType={viewType}
        toggleViewType={toggleViewType}
        hasAddButton={accessList.includes("add")}
        newButtonText={translate("Add New Role")}
        handleNewButton={handleNewRole}
        handleReloadButton={handleReload}
        hasSubText
        subText={translate(
          "Include Detailed Role Information in Each Section.",
        )}
      />
      {accessList.includes("view") ? (
        <div>
          {viewType === "list" ? (
            <Table
              isSN
              centerColumns={[2]}
              headers={tableHeaders}
              data={tableData}
              pagination={pagination}
              handlePagination={handlePagination}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 justify-between gap-x-[1.125rem] gap-y-[2.25rem]">
              {allRoles.data.data.map(({ id, title, updatedAt, isActive }) => (
                <div
                  key={id}
                  className="relative space-y-[1rem] p-[0.75rem] bg-white min-w-[20rem] rounded-[0.75rem] text-start"
                >
                  <div className="absolute top-3 right-3 flex items-center gap-1">
                    {accessList.includes("edit") && (
                      <button
                        type="button"
                        aria-label="Edit role"
                        title="Edit Role"
                        className="inline-flex items-center justify-center rounded-md p-0.5 transition hover:bg-blue-50"
                        onClick={() => handleEditRole(id)}
                      >
                        <MdEditSquare
                          size={18}
                          aria-hidden="true"
                          className="cursor-pointer text-[#0090DD] transition-opacity hover:text-blue-800 hover:opacity-80"
                        />
                      </button>
                    )}
                    {accessList.includes("delete") && (
                      <DeleteButton onClick={() => handleDeleteTrigger(id)} />
                    )}
                  </div>
                  <h2 className="font-[700] text-[#0091dd] pr-12">{title}</h2>
                  <p>
                    Updated at: &nbsp;{" "}
                    {moment(updatedAt).format("DD-MMM, YYYY")}
                  </p>
                  <p className="flex items-center gap-[2rem]">
                    Active :{" "}
                    {isActive ? (
                      <FaCircleCheck
                        className="text-[#0090dd]"
                        aria-label="Active"
                        role="img"
                      />
                    ) : (
                      <FaCircleXmark
                        className="text-red-500"
                        aria-label="Inactive"
                        role="img"
                      />
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>Has No permissions to View Table</div>
      )}
      <Drawer isOpen={isOpen} setIsOpen={setIsOpen} width="w-[100%] md:w-[50%]">
        {drawerType === "add" ? (
          <AddRoleForm isOpen={isOpen} setIsOpen={setIsOpen} />
        ) : (
          <EditRoles id={editId} setIsOpen={setIsOpen} />
        )}
      </Drawer>
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </>
  );
}

const tableHeaders = ["Role", "Updated At", "Is Active", "Actions"];
