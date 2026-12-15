import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

type PaginationMedia = {
  data: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type PaginationProps = {
  media: PaginationMedia;
  handlePageChange: (page: number) => void;
  onPageSizeChange?: (limit: number) => void;
  pageSizeOptions?: number[];
};

export default function Pagination({
  media,
  handlePageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
}: PaginationProps) {
  const { page, limit, total, totalPages } = media.data;
  const canGoPrev = page > 1 && total > 0;
  const canGoNext = page < totalPages && total > 0;

  return (
    <div className="flex w-full flex-col gap-3 py-4 px-2 font-[400] text-[14px] text-[#2F2B3D] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap">
        <span>Show:</span>
        {onPageSizeChange ? (
          <select
            aria-label="Items per page"
            value={limit ?? 10}
            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm focus:border-primaryColor/40 focus:outline-none focus:ring-2 focus:ring-primaryColor/15"
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        ) : (
          <span>{limit ?? 0}</span>
        )}
        <span>Entries</span>
      </div>

      <div className="flex justify-center gap-1 font-[500] text-[#333333] text-xs sm:gap-[0.25rem] sm:text-[0.75rem]">
        <button
          type="button"
          className={`rounded-full border bg-white flex justify-center items-center py-[0.5rem] px-[0.75rem] ${
            canGoPrev ? "cursor-pointer" : "cursor-not-allowed opacity-50"
          }`}
          disabled={!canGoPrev}
          onClick={() => handlePageChange(page - 1)}
          aria-label="Previous page"
        >
          <MdKeyboardArrowLeft />
        </button>

        {Array.from({ length: totalPages }).map((_, index) => {
          const pageNumber = index + 1;
          const isCurrentPage = page === pageNumber;
          const isNextPage = page + 1 === pageNumber;

          if (isCurrentPage || isNextPage) {
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => handlePageChange(pageNumber)}
                className={`rounded-full flex justify-center items-center py-[0.5rem] px-[0.75rem] cursor-pointer ${
                  isCurrentPage
                    ? "bg-primaryColor text-white"
                    : "bg-white border"
                }`}
              >
                {pageNumber}
              </button>
            );
          }

          if (pageNumber === page + 2) {
            return (
              <div
                key="ellipsis"
                className="flex items-center justify-center px-[0.75rem] py-[0.5rem] text-[#999999]"
              >
                ...
              </div>
            );
          }

          return null;
        })}

        <button
          type="button"
          className={`rounded-full border bg-white flex justify-center items-center py-[0.5rem] px-[0.75rem] ${
            canGoNext ? "cursor-pointer" : "cursor-not-allowed opacity-50"
          }`}
          disabled={!canGoNext}
          onClick={() => handlePageChange(page + 1)}
          aria-label="Next page"
        >
          <MdKeyboardArrowRight />
        </button>
      </div>

      <div className="flex justify-center gap-2 text-xs sm:gap-6 sm:text-sm">
        <p className="whitespace-nowrap">
          Page {page ?? 0} of {totalPages ?? 0}
        </p>
        <p className="whitespace-nowrap">Total: {total ?? 0}</p>
      </div>
    </div>
  );
}
