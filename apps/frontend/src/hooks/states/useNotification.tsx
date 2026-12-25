import {
  setIsConnected,
  setNotification,
  setNotifications,
  setTotal,
  setUnread,
  updateNotification,
} from "@/redux/slices/notification-slice";
import type { AppDispatch, RootState } from "@/redux/store";
import { bindActionCreators } from "@reduxjs/toolkit";
import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

const actionCreators = {
  setNotification,
  setNotifications,
  updateNotification,
  setUnread,
  setTotal,
  setIsConnected,
};

const useNotification = () => {
  const dispatch = useDispatch<AppDispatch>();
  const notificationState = useSelector(
    (state: RootState) => state.notification,
  );

  // Stable between renders: the socket effect depends on these
  const actions = useMemo(
    () => bindActionCreators(actionCreators, dispatch),
    [dispatch],
  );

  return { ...notificationState, ...actions };
};

export default useNotification;
