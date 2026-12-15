import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function PageFilterWrapper({
  title,
  children,
  defaultCollapsed = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultCollapsed?: boolean;
}) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <div className="mb-3 border border-gray-200 bg-white rounded-lg shadow-sm overflow-hidden sm:mb-4">
      <div className={`px-4 pt-3 sm:px-6 sm:pt-4 ${isCollapsed ? "pb-3 sm:pb-4" : "pb-0"}`}>
        <div
          className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 ${
            isCollapsed ? "mb-0" : "mb-3 sm:mb-4"
          }`}
        >
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={toggleCollapse}
          >
            <h3 className="text-base font-semibold text-gray-800 group-hover:text-gray-900 sm:text-lg">
              {title}
            </h3>
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={isCollapsed ? "Expand filters" : "Collapse filters"}
            >
              {isCollapsed ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronUp className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isCollapsed
            ? "max-h-0 opacity-0 overflow-hidden"
            : "max-h-[2000px] opacity-100 px-4 pb-4 sm:px-6 sm:pb-6"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
