import { Outlet, useLocation } from "react-router-dom";
import SideMenu from "./sideMenu";
import TopMenu from "./topMenu";
import TopMenuMobile from "./topMenuMobile";
import { useEffect, useRef, useState } from "react";
import { useGetSettingQuery } from "@/redux/services/settings";
import { buildAssetUrl } from "@/utils/buildAssetUrl";

export default function Layout() {
  // notification system disabled
  // const { connect } = useWebSocket();
  // useEffect(() => {
  //   connect();
  // }, []);

  const [sideMenuOpen, setSideMenuOpen] = useState<boolean>(true);
  const { data: settings } = useGetSettingQuery("");
  const location = useLocation();
  const desktopScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const href = settings?.data?.fav_icon
      ? buildAssetUrl(settings.data.fav_icon)
      : "/fav.webp";
    let link = document.querySelector(
      "link[rel='icon']",
    ) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.type = "image/png";
      link.href = href;
    }
  }, [settings]);

  // Start each module/page from the top (mobile: window; desktop: content pane).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    desktopScrollRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <>
      {/* For Desktop View */}
      <div className="hidden w-full lg:flex bg-[#f2f6fa]">
        {/* Side Menu */}
        <div
          className={`flex h-screen flex-col overflow-hidden fixed left-0 top-0 border-r border-slate-200/70 bg-white shadow-[4px_0_24px_-12px_rgba(15,23,42,0.12)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sideMenuOpen ? "w-80 z-10" : "w-[5.5rem] z-40"
          }`}
        >
          <SideMenu
            setToggleState={setSideMenuOpen}
            sideMenuOpen={sideMenuOpen}
          />
        </div>
        <div
          className={`ml-0 flex min-w-0 flex-1 flex-col h-screen ${
            sideMenuOpen
              ? "lg:ml-80 lg:w-[calc(100%-20rem)]"
              : "lg:ml-[5.5rem] lg:w-[calc(100%-5.5rem)]"
          }`}
        >
          {/* Main Content */}
          <div className="relative z-30 w-full">
            <TopMenu
              sideMenuOpen={sideMenuOpen}
              setSideMenuOpen={setSideMenuOpen}
            />
          </div>
          {/* Page content — transparent; white cards live inside each page */}
          <div
            ref={desktopScrollRef}
            className="flex-1 w-full overflow-auto bg-transparent px-4 py-3"
          >
            <Outlet />
          </div>
        </div>
      </div>
      {/* for Mobile View — one page scroll from the top (no nested overflow) */}
      <div className="block min-h-screen w-full bg-[#f2f6fa] lg:hidden">
        <TopMenuMobile />

        {/* Page content — transparent; cards inside pages provide white surfaces */}
        <div className="w-full px-4 pb-4 pt-1 overflow-x-hidden">
          <Outlet />
        </div>
      </div>
    </>
  );
}
