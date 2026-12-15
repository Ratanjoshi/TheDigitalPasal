import useTranslation from "@/locale/useTranslation";
import { PaginationType } from "@/types/commonTypes";
import React from "react";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";
import TablePageSizeSelect from "@/components/Select/TablePageSizeSelect";

interface TableProps {
  headers: string[] | any;
  data: any[][];
  pagination: PaginationType;
  isSN?: boolean;
  centerColumns?: number[];
  handlePagination: (pagination: PaginationType) => void;
}

const Table: React.FC<TableProps> = ({
  headers,
  data,
  pagination,
  isSN,
  centerColumns = [],
  handlePagination,
}) => {
  const translate = useTranslation();

  const isCentered = (index: number) =>
    centerColumns.includes(index) || index === headers.length - 1;

  const isLastColumn = (index: number) => index === headers.length - 1;

  const renderCellContent = (cell: unknown, cellIndex: number) => {
    if (React.isValidElement(cell)) {
      // Last column (Actions): keep icons tight; clip absolute hover
      // tooltips so they cannot expand the table/scroll width.
      if (isLastColumn(cellIndex)) {
        return (
          <div className="inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden">
            {cell}
          </div>
        );
      }

      return <div className="whitespace-nowrap p-[1px] sm:whitespace-normal">{cell}</div>;
    }

    if (cell == null || cell === "") return "—";

    return (
      <span
        className="whitespace-nowrap sm:whitespace-normal"
        title={String(cell)}
      >
        {`${cell}`}
      </span>
    );
  };

  const colSpan = isSN ? headers.length + 1 : headers.length;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
        <div className="inline-block min-w-full align-middle sm:block sm:w-full">
          <table className="w-full min-w-max border-collapse text-sm text-gray-800 sm:min-w-0">
            <thead className="bg-primaryColor">
              <tr>
                {isSN && (
                  <th className="whitespace-nowrap px-3 py-3.5 text-left text-sm font-semibold text-white sm:px-4">
                    S.N.
                  </th>
                )}
                {headers.map((header: string, index: number) => (
                  <th
                    key={index}
                    className={[
                      "py-3.5 text-sm font-semibold text-white",
                      isLastColumn(index)
                        ? "w-0 whitespace-nowrap px-2 text-center sm:px-3"
                        : "whitespace-nowrap px-3 sm:px-4",
                      isCentered(index) ? "text-center" : "text-left",
                    ].join(" ")}
                  >
                    {translate(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 transition-colors hover:bg-slate-50/80"
                  >
                    {isSN && (
                      <td className="whitespace-nowrap px-3 py-3 align-middle text-left text-sm text-gray-600 sm:px-4">
                        {index + 1}
                      </td>
                    )}
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={[
                          "align-middle",
                          isLastColumn(cellIndex)
                            ? "w-0 overflow-hidden whitespace-nowrap px-2 py-3 text-center sm:px-3"
                            : "whitespace-nowrap px-3 py-3 sm:whitespace-normal sm:px-4",
                          isCentered(cellIndex)
                            ? "text-center"
                            : "text-left",
                        ].join(" ")}
                      >
                        {renderCellContent(cell, cellIndex)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    {translate("No data available")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && (
        <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full items-center justify-between gap-3 sm:contents">
            <label className="inline-flex items-center gap-2 text-sm text-gray-600">
              Show
              <TablePageSizeSelect
                value={pagination.limit}
                onChange={(limit) =>
                  handlePagination({
                    ...pagination,
                    limit,
                  })
                }
              />
              entries
            </label>

            <div className="flex items-center gap-2">
              <button
                className="rounded-md border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={pagination.page === 1 || pagination.total === 0}
                onClick={() =>
                  handlePagination({
                    ...pagination,
                    page: pagination.page - 1,
                  })
                }
                aria-label="Previous Page"
              >
                <FaAngleLeft size={16} />
              </button>
              <button
                className="rounded-md border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={
                  pagination.page === pagination.totalPages ||
                  pagination.total === 0
                }
                onClick={() =>
                  handlePagination({
                    ...pagination,
                    page: pagination.page + 1,
                  })
                }
                aria-label="Next Page"
              >
                <FaAngleRight size={16} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 text-sm text-gray-600">
            <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-gray-200 whitespace-nowrap">
              Page {pagination.page} of {pagination.totalPages || 0}
            </span>
            <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-gray-200 whitespace-nowrap">
              Total: {pagination.total}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
