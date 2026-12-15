import { useState } from "react";
import { IoMdInformationCircle } from "react-icons/io";
import { FaServer } from "react-icons/fa";
import BasicInfo from "./BasicInfo";
import AccountManagement from "./AccountManagement";
import useTranslation from "@/locale/useTranslation";

const tabButtonClass = (active: boolean) =>
  [
    "flex min-w-[min(100%,14rem)] shrink-0 items-start gap-3 rounded-lg border p-4 text-left transition-colors",
    "xl:min-w-0 xl:w-full xl:px-5 xl:py-6",
    active
      ? "border-primaryColor bg-primaryColor/5"
      : "border-gray-200 hover:border-gray-300 bg-white",
  ].join(" ");

export default function UserProfile() {
  const translate = useTranslation();
  const [tabSection, setTabSection] = useState<string>("BasicInfo");

  return (
    <div>
      <div className="mt-10 flex flex-col gap-6 rounded-3xl bg-white px-4 py-6 shadow-lg sm:px-6 lg:px-8 xl:flex-row xl:gap-8 xl:py-8">
        <nav
          aria-label="Profile sections"
          className="flex shrink-0 gap-3 overflow-x-auto pb-1 scrollbar-hide xl:w-64 xl:flex-col xl:overflow-visible xl:pb-0 2xl:w-72"
        >
          <button
            type="button"
            className={tabButtonClass(tabSection === "BasicInfo")}
            onClick={() => setTabSection("BasicInfo")}
          >
            <IoMdInformationCircle className="h-8 w-8 shrink-0 text-primaryColor" />
            <div className="min-w-0">
              <h3 className="text-sm font-medium leading-snug text-gray-900">
                {translate("Basic Information")}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {translate("Fundamentals")}
              </p>
            </div>
          </button>
          <button
            type="button"
            className={tabButtonClass(tabSection === "AccountManagement")}
            onClick={() => setTabSection("AccountManagement")}
          >
            <FaServer className="h-8 w-8 shrink-0 text-primaryColor" />
            <div className="min-w-0">
              <h3 className="text-sm font-medium leading-snug text-gray-900">
                {translate("Account Management")}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {translate("Change Password")}
              </p>
            </div>
          </button>
        </nav>

        <div className="min-w-0 flex-1">
          {tabSection === "BasicInfo" && <BasicInfo />}
          {tabSection === "AccountManagement" && <AccountManagement />}
        </div>
      </div>
    </div>
  );
}
