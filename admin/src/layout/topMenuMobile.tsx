import { GiHamburgerMenu } from "react-icons/gi";
import { useAppSelector } from "@/redux/store/hooks";
import { useEffect, useState } from "react";
import Drawer from "@/components/Drawer";
import SideMenu from "./sideMenu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { useLocation, useNavigate } from "react-router-dom";
import useTranslation from "@/locale/useTranslation";
import { useDispatch } from "react-redux";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { deleteToken } from "@/utils/tokenHandler";
import { useLogoutMutation } from "@/redux/services/authentication";
import { clearProfile } from "@/redux/feature/profileSlice";
import { setLogout } from "@/redux/feature/authSlice";
import { persistor } from "@/redux/store/store";
import { api } from "@/redux/store/api";
import SearchBox from "@/components/SearchBox";
import { LogOut, UserRound } from "lucide-react";
import { buildAssetUrl } from "@/utils/buildAssetUrl";

export default function TopMenuMobile() {
  const location = useLocation();
  const currentPath = location.pathname.split("/");
  const navigate = useNavigate();
  const translate = useTranslation();
  const dispatch = useDispatch();

  const [logout] = useLogoutMutation();

  const userId = useAppSelector((state) => state.auth.id);
  const authUsername = useAppSelector((state) => state.auth.username);
  const profileImage = useAppSelector((state) => state.profile.imageUrl);
  const username = useAppSelector((state) => state.profile.username);
  const email = useAppSelector((state) => state.profile.email);

  const [toggleState, setToggleState] = useState<boolean>(false);

  const handleToggleState = () => {
    setToggleState(!toggleState);
  };

  const handleLogout = async () => {
    try {
      const response = await logout({ id: userId }).unwrap();
      handleResponse({ res: response, onSuccess: () => {} });
    } catch (error) {
      handleError({ error });
    }
    deleteToken("token");
    dispatch(clearProfile());
    dispatch(setLogout());
    dispatch(api.util.resetApiState());
    persistor.purge();
  };

  const displayName = username || authUsername || "Admin";
  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarSrc = profileImage ? buildAssetUrl(profileImage) : "";
  const showAvatar = Boolean(avatarSrc) && !avatarFailed;

  useEffect(() => {
    setAvatarFailed(false);
  }, [profileImage]);

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#f2f6fa] px-4 pb-3 pt-4">
        <div className="mb-3 flex items-center">
          <button
            type="button"
            onClick={handleToggleState}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition hover:bg-white"
            aria-label="Open menu"
          >
            <GiHamburgerMenu size={22} />
          </button>
        </div>

        <div className="flex w-full items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06)]">
          <SearchBox />

          <div className="mx-0.5 h-8 w-px shrink-0 bg-[#E2E8F0]" aria-hidden />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-1.5 transition hover:bg-[#F8FAFC] focus-visible:outline-none"
                aria-label="Open profile menu"
              >
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#E2E8F0] to-[#CBD5E1] ring-2 ring-white">
                  {showAvatar ? (
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <UserRound
                      className="h-[18px] w-[18px] text-[#64748B]"
                      strokeWidth={1.75}
                    />
                  )}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1.5">
              <DropdownMenuLabel className="px-2 py-2 font-normal">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  {displayName}
                </p>
                {email ? (
                  <p className="truncate text-xs font-normal text-[#64748B]">
                    {email}
                  </p>
                ) : null}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer rounded-md px-2 py-2"
                onClick={() => navigate("/admin/profile")}
              >
                <UserRound className="mr-2 h-4 w-4 text-[#64748B]" />
                <span
                  className={
                    currentPath.includes("profile")
                      ? "font-medium text-primaryColor"
                      : ""
                  }
                >
                  {translate("My Profile")}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer rounded-md px-2 py-2 text-[#DC2626] focus:bg-red-50 focus:text-[#DC2626]"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                {translate("Log Out")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Drawer
        isOpen={toggleState}
        setIsOpen={setToggleState}
        position="left"
        showCloseButton={false}
        className="z-50 w-[min(88vw,20rem)] sm:w-[30%] md:w-[28%] lg:w-[30%]"
      >
        <SideMenu setToggleState={setToggleState} sideMenuOpen={true} />
      </Drawer>
    </>
  );
}
