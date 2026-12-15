import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import { useAppSelector } from "../../redux/store/hooks";
import { useGetProfileQuery } from "@/redux/services/authentication";
import { useDispatch } from "react-redux";
import { setProfile } from "@/redux/feature/profileSlice";
import {
  forceLogout,
  getStoredToken,
  isSessionExpiredApiError,
  isTokenExpired,
} from "@/utils/authSession";

interface ProtectedRouteType {
  children: React.ReactNode;
}

const SESSION_CHECK_INTERVAL_MS = 30_000;

export const ProtectedRoute: React.FC<ProtectedRouteType> = ({ children }) => {
  const dispatch = useDispatch();
  const auth = useAppSelector((state) => state.auth.token);
  const userId = useAppSelector((state) => state.auth.id);

  // Key the query by user id so a previous session's profile is never reused
  // after logout → login as a different account (cache key was previously "").
  const {
    data: userProfile,
    isSuccess: success,
    error,
  } = useGetProfileQuery(userId ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    const token = getStoredToken();
    if (token && isTokenExpired(token)) {
      forceLogout({ message: "Session expired. Please log in again." });
      return;
    }

    const intervalId = window.setInterval(() => {
      const currentToken = getStoredToken();
      if (currentToken && isTokenExpired(currentToken)) {
        forceLogout({ message: "Session expired. Please log in again." });
      }
    }, SESSION_CHECK_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [auth]);

  useEffect(() => {
    if (error && isSessionExpiredApiError(error)) {
      forceLogout({ message: "Session expired. Please log in again." });
    }
  }, [error]);

  useEffect(() => {
    if (userProfile && userProfile.data) {
      dispatch(setProfile(userProfile.data));
    }
  }, [userProfile, success, dispatch]);

  if (!auth) {
    return <Navigate to="/" replace />;
  }

  return children;
};
