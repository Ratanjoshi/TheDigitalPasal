import useTranslation from "@/locale/useTranslation";
import { useGetSettingQuery } from "@/redux/services/settings";
import { checkViewAccessList } from "@/utils/accessHelper";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { LayoutDashboard, PanelLeft, ShoppingCart } from "lucide-react";
import { SetStateAction, useEffect, useState } from "react";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../assets/fav.webp";
import SideMenuCollapsedWrap from "./SideMenuCollapsedWrap";
import SideMenuIcon from "./SideMenuIcon";
import SideMenuItemShell from "./SideMenuItemShell";
import {
  SIDE_MENU_COLLAPSED_BTN,
  isMenuPathActive,
} from "./sideMenuConstants";
import { SideListMenuType, SideMenuList } from "./sideMenuList";
export default function SideMenu({
  setToggleState,
  sideMenuOpen,
}: Readonly<{
  setToggleState?: React.Dispatch<SetStateAction<boolean>>;
  sideMenuOpen: boolean;
}>) {
  const location = useLocation();
  const currentPath = location.pathname.split("/");
  const translate = useTranslation();
  const navigate = useNavigate();
  const viewAccess = checkViewAccessList();
  const settingsGroup = SideMenuList.find((each) => each.name === "Settings");
  const settingsPaths = [
    settingsGroup?.path,
    ...(settingsGroup?.menu?.map((m) => m.path) || []),
  ].filter(Boolean) as string[];
  const isSettingsView = settingsPaths.some((p) =>
    location.pathname.startsWith(p),
  );
  const filteredSideMenuList = isSettingsView
    ? SideMenuList.filter((each) => each.name === "Settings")
    : SideMenuList;

  const [isVisible, setIsVisible] = useState<number[]>([]);
  const { data: settings } = useGetSettingQuery("");
  useEffect(() => {
    if (isSettingsView) {
      const sg = SideMenuList.find((m) => m.name === "Settings");
      if (sg) {
        setIsVisible([sg.key]);
      }
      return;
    }

    const groupsToOpen = SideMenuList.filter((group) =>
      group.menu?.some(
        (item) => item.path && isMenuPathActive(item.path, location.pathname),
      ),
    ).map((group) => group.key);

    setIsVisible(groupsToOpen);
  }, [isSettingsView, location.pathname]);

  useEffect(() => {
    if (!isSettingsView) {
      try {
        localStorage.setItem("lastMainPath", location.pathname);
      } catch (_) {
        // ignore storage errors
      }
    }
  }, [isSettingsView, location.pathname]);

  useEffect(() => {
    if (location.pathname === "/admin/settings") {
      navigate("/admin/settings/list", { replace: true });
    }
  }, [location.pathname, navigate]);

  const handleClick = (key: number) => {
    setIsVisible((prev) => (prev.includes(key) ? [] : [key]));
  };

  const handleNavigate = (
    name: string,
    path?: string,
    options?: { keepOpen?: boolean },
  ) => {
    navigate(path ? path : "");
    // Keep sidebar open when entering Settings so its submenu stays reachable
    if (options?.keepOpen) return;
    // Auto-minimize drawer only on tablet/mobile
    try {
      if (
        setToggleState &&
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(max-width: 1023px)").matches
      ) {
        setToggleState(false);
      }
    } catch (_) {
      // ignore
    }
  };
  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* logo section — fixed at top */}
      <div
        className={`shrink-0 ${sideMenuOpen ? "px-3 pt-3.5" : "px-2 pt-4"}`}
      >
        <div
          className={`flex items-center ${sideMenuOpen ? "justify-between" : "justify-center"}`}
        >
        {sideMenuOpen && (
          <>
            <img
              src={
                settings?.data?.brandingImage
                  ? buildAssetUrl(settings.data.brandingImage)
                  : Logo
              }
              alt="Logo"
              className="mx-1 h-[30px]  object-contain"
            />
            {setToggleState && (
              <button
                type="button"
                onClick={() => setToggleState(false)}
                aria-label="Collapse sidebar"
                className={`mr-1 flex items-center justify-center text-slate-600 transition-all duration-200 hover:bg-primaryColor hover:text-white ${SIDE_MENU_COLLAPSED_BTN} bg-[#F1F5F9]`}
              >
                <MdKeyboardArrowLeft size={20} />
              </button>
            )}
          </>
        )}

        {!sideMenuOpen && (
          <button
            type="button"
            onClick={() => setToggleState && setToggleState((cur) => !cur)}
            aria-label="Expand sidebar"
            className={`flex items-center justify-center text-slate-600 transition-all duration-200 hover:bg-primaryColor hover:text-white ${SIDE_MENU_COLLAPSED_BTN} bg-[#F1F5F9]`}
          >
            <PanelLeft size={22} strokeWidth={1.75} />
          </button>
        )}
        </div>
      </div>

      {/* scrollable nav — flyouts use a portal, so overflow can be clipped here */}
      <nav
        aria-label="Main navigation"
        className={`sidebar-nav-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain ${
          sideMenuOpen ? "px-3 pb-6" : "px-2 pb-6"
        }`}
      >
      <div
        className={`mt-4 flex flex-col gap-1.5 ${!sideMenuOpen ? "items-center" : ""}`}
      >
        {isSettingsView && sideMenuOpen && (
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => {
                let fallback = "/admin/dashboard";
                try {
                  const last = localStorage.getItem("lastMainPath");
                  navigate(last || fallback);
                } catch (_) {
                  navigate(fallback);
                }
              }}
              className="flex items-center gap-2 text-sm px-2 py-1 rounded hover:bg-gray-100"
            >
              <MdKeyboardArrowLeft />
              <span>Go back</span>
            </button>
          </div>
        )}
        {/* Dashboard */}
        {!isSettingsView && viewAccess.includes("Dashboard") && (
          <SideMenuCollapsedWrap
            label="Dashboard"
            sideMenuOpen={sideMenuOpen}
            onNavigate={handleNavigate}
            translate={translate}
          >
            <SideMenuItemShell
              sideMenuOpen={sideMenuOpen}
              active={currentPath.includes("dashboard")}
              onClick={() => handleNavigate("Dashboard", "/admin/dashboard")}
            >
              <div className="flex items-center gap-2">
                <SideMenuIcon>
                  <LayoutDashboard />
                </SideMenuIcon>
                {sideMenuOpen && (
                  <p className="text-[0.975rem] font-medium tracking-[-0.01em] transition-transform duration-300 ease-out group-hover:translate-x-0.5">
                    Dashboard
                  </p>
                )}
              </div>
            </SideMenuItemShell>
          </SideMenuCollapsedWrap>
        )}

        {/* Sales */}
        {!isSettingsView && viewAccess.includes("Order") && (
          <SideMenuCollapsedWrap
            label="Sales"
            sideMenuOpen={sideMenuOpen}
            onNavigate={handleNavigate}
            translate={translate}
          >
            <SideMenuItemShell
              sideMenuOpen={sideMenuOpen}
              active={currentPath.includes("order")}
              onClick={() => handleNavigate("Sales", "/admin/order/list")}
            >
              <div className="flex items-center gap-2">
                <SideMenuIcon>
                  <ShoppingCart />
                </SideMenuIcon>
                {sideMenuOpen && (
                  <p className="text-[0.975rem] font-medium tracking-[-0.01em] transition-transform duration-300 ease-out group-hover:translate-x-0.5">
                    Sales
                  </p>
                )}
              </div>
            </SideMenuItemShell>
          </SideMenuCollapsedWrap>
        )}

        {/* {viewAccess.includes("Supplier") && ( */}
        {/* <div
          className={`${
            currentPath.includes("supplier") ? "bg-primaryColor text-white" : ""
          } hover:bg-primaryColor hover:text-white flex justify-between items-center rounded-[0.25rem] py-[0.75rem] px-[0.75rem] cursor-pointer mt-[0.25rem]`}
          onClick={() => handleNavigate("request", "/admin/supplier/list")}
        >
          <div className="flex items-center gap-[0.5rem]">
            <div
              className={`${sideMenuOpen ? "h-5 w-5" : "h-7 w-7"} flex items-center`}
            >
              <Container />
            </div>
            {sideMenuOpen && <p className="font-[400] text-[1rem]">Supplier</p>}
          </div>
        </div> */}
        {/* )} */}
        {/* Apps and Pages */}
        {filteredSideMenuList.map((each: SideListMenuType, index) => {
          const subMenuList = each.menu
            ? each.menu.map((each) => each.name)
            : [each.name];
          const hasInventoryAccess =
            viewAccess.includes("Inventory") || viewAccess.includes("Product");
          const hasAccess =
            each.name === "Inventory"
              ? hasInventoryAccess
              : subMenuList.some((item) => viewAccess.includes(item));
          if (!hasAccess) return null; // Completely remove unauthorized menu groups/items

          const visibleSubItems =
            (each.menu as SideListMenuType[] | undefined)?.filter((item) => {
              if (
                item.name === "Recently Deleted" ||
                item.name === "Ledger"
              ) {
                return (
                  viewAccess.includes("Company Settings") ||
                  viewAccess.includes("Recently Deleted") ||
                  viewAccess.includes("Ledger")
                );
              }
              return viewAccess.includes(item.name);
            }) || [];

          const isGroupActive = visibleSubItems.some(
            (item) =>
              item.path && isMenuPathActive(item.path, location.pathname),
          );
          const isLeafActive =
            currentPath.includes(each.name.toLowerCase()) ||
            currentPath.includes(each.name.toLowerCase() + "-category");

          return (
            <div
              key={index}
              className={!sideMenuOpen ? "flex justify-center" : "space-y-1"}
            >
              {sideMenuOpen && each.section && (
                <p className="mb-1.5 mt-4 px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 first:mt-1">
                  {translate(each.section)}
                </p>
              )}
              {each.menu ? (
                <SideMenuCollapsedWrap
                  label={translate(each.label || each.name)}
                  sideMenuOpen={sideMenuOpen}
                  subItems={visibleSubItems}
                  onNavigate={handleNavigate}
                  translate={translate}
                >
                  <SideMenuItemShell
                    sideMenuOpen={sideMenuOpen}
                    active={isGroupActive}
                    onClick={() => {
                      if (!sideMenuOpen && visibleSubItems.length > 0) {
                        return;
                      }
                      if (isSettingsView && each.name === "Settings") {
                        handleClick(each.key);
                      } else if (each.name === "Settings" && each.path) {
                        handleNavigate(each.name, each.path, {
                          keepOpen: true,
                        });
                      } else if (each.path) {
                        handleNavigate(each.name, each.path);
                      } else {
                        handleClick(each.key);
                      }
                    }}
                  >
                    <div className="flex w-full items-center gap-2.5">
                      <SideMenuIcon>{each.icon}</SideMenuIcon>
                      {sideMenuOpen && (
                        <p className="flex-1 text-start text-[0.975rem] font-medium tracking-[-0.01em] transition-transform duration-300 ease-out group-hover:translate-x-0.5">
                          {translate(each.label || each.name)}
                        </p>
                      )}
                    </div>
                    {sideMenuOpen &&
                      (!each.path ||
                        (isSettingsView && each.name === "Settings")) && (
                        <MdKeyboardArrowRight
                          className={`shrink-0 text-current/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isVisible.includes(each.key) ? "rotate-90" : ""
                          }`}
                          size={20}
                        />
                      )}
                  </SideMenuItemShell>
                </SideMenuCollapsedWrap>
              ) : (
                <SideMenuCollapsedWrap
                  label={translate(each.label || each.name)}
                  sideMenuOpen={sideMenuOpen}
                  onNavigate={handleNavigate}
                  translate={translate}
                >
                  <SideMenuItemShell
                    sideMenuOpen={sideMenuOpen}
                    active={isLeafActive}
                    onClick={() => {
                      if (each.path) {
                        handleNavigate(each.name, each.path);
                      } else {
                        handleClick(each.key);
                      }
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <SideMenuIcon>{each.icon}</SideMenuIcon>
                      {sideMenuOpen && (
                        <p className="text-start text-[0.975rem] font-medium tracking-[-0.01em] transition-transform duration-300 ease-out group-hover:translate-x-0.5">
                          {translate(each.label || each.name)}
                        </p>
                      )}
                    </div>
                  </SideMenuItemShell>
                </SideMenuCollapsedWrap>
              )}

              {/* sub menu — animated accordion, no divider lines */}
              {sideMenuOpen &&
                !(each.name === "Settings" && !isSettingsView) &&
                visibleSubItems.length > 0 && (
                  <div
                    className="side-menu-submenu"
                    data-open={isVisible.includes(each.key)}
                  >
                    <div className="side-menu-submenu-inner">
                      <div className="ml-3 mt-1 space-y-1 pb-1 pl-3">
                        {visibleSubItems.map((item, idx) => {
                          const childActive =
                            !!item.path &&
                            isMenuPathActive(item.path, location.pathname);
                          return (
                            <button
                              type="button"
                              key={`${each.key}-${idx}`}
                              className={`side-menu-submenu-item group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                childActive
                                  ? "bg-primaryColor text-white shadow-[0_6px_16px_-8px_rgba(15,23,42,0.4)]"
                                  : "text-slate-600 hover:translate-x-0.5 hover:bg-primaryColor hover:text-white hover:shadow-[0_6px_16px_-10px_rgba(15,23,42,0.3)]"
                              }`}
                              style={{
                                animationDelay: isVisible.includes(each.key)
                                  ? `${idx * 45}ms`
                                  : undefined,
                              }}
                              onClick={() =>
                                handleNavigate(item.name, item.path)
                              }
                            >
                              <SideMenuIcon size="sm">{item.icon}</SideMenuIcon>
                              <span className="min-w-0 flex-1 truncate text-[0.95rem] font-medium tracking-[-0.01em]">
                                {translate(item.label || item.name)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          );
        })}
      </div>
      </nav>
    </div>
  );
}
