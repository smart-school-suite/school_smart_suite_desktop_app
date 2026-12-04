import React from "react";
import { CSSTransition } from "react-transition-group";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
} from "@floating-ui/react";
import { useState, useEffect } from "react";
import TextDisplay from "../TextComponents/TextDisplay";
import { useGetNotifications } from "../../hooks/notification/useGetNotification";
import { useMarkAllNotificationsAsRead } from "../../hooks/notification/useMarkAllNotifcationAsRead";
import { formatISOTimeSince } from "../../utils/functions";
import { useSelector } from "react-redux";
import { HEAD_ACTION, HEAD_ACTION_SIZE, headActionTone } from "../NavBars/headAction";
import { Bell } from "lucide-react";
function NotificationDropdown() {
  const [isToggled, setIsToggeled] = useState(false);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { data: notifications, isLoading } = useGetNotifications();
  const { refs, floatingStyles } = useFloating({
    placement: "bottom-end",
    middleware: [offset(5), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    const handleClickOutSide = (event) => {
      if (
        !refs.reference.current?.contains(event.target) &&
        !refs.floating.current?.contains(event.target)
      ) {
        setIsToggeled(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutSide);
    return () => document.removeEventListener("mousedown", handleClickOutSide);
  }, [refs]);

  const toggleDropdown = () => {
    setIsToggeled((prevalue) => !prevalue);
  };

  return (
    <>
      <div
        className={`${HEAD_ACTION} ${headActionTone(darkMode)} position-relative`}
        style={HEAD_ACTION_SIZE}
        ref={refs.setReference}
        onClick={toggleDropdown}
        role="button"
        aria-label="Notifications"
      >
        <Bell size={15} className="z-1" aria-hidden="true" />
        {notifications?.data?.unread?.length > 0 ? (
          <button className="notification-pill" style={{ top: "-0.4rem", right: "-0.4rem" }}>
            {isLoading ? null : notifications?.data?.unread?.length}
          </button>
        ) : null}
      </div>
      <CSSTransition
        in={isToggled}
        timeout={300}
        classNames="dropdown"
        unmountOnExit
      >
        <div
          className={`${darkMode ? 'dark-bg dark-mode-border dark-mode-text' : "bg-white border-none"} px-3 py-2 card shadow-sm rounded-4 position-absolute`}
          ref={refs.setFloating}
          style={{ ...floatingStyles, zIndex: 1000, width: "27%" }}
        >
          <span className="font-size-lg my-2 fw-bold">Notifications</span>
          <div className="notifcation-container">
            <Notifications
              isLoading={isLoading}
              notificationData={notifications?.data}
            />
          </div>
        </div>
      </CSSTransition>
    </>
  );
}

export default NotificationDropdown;

function Notifications({ notificationData, isLoading }) {
  const { mutate: markAllNotificationAsRead } = useMarkAllNotificationsAsRead();
  useEffect(() => {
    if (notificationData?.unread?.length > 0) {
      markAllNotificationAsRead();
    }
  }, [notificationData?.unread]);
  return (
    <>
      {isLoading ? null : (
        <>
          {(notificationData?.unread ?? []).map((items) => (
            <>
              <div className="d-flex flex-row align-items-center gap-2 w-100 px-1">
                <div className="blue-pill"></div>
                <div className="d-flex flex-column w-100 gap-2">
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="font-size-sm fw-semibold">
                      {items.data.title}
                    </span>
                    <span style={{ fontSize: "0.65rem" }}>
                      {formatISOTimeSince(items.created_at)}
                    </span>
                  </div>
                  <TextDisplay
                    content={items.data.body || items.data.message}
                    maxLength={100}
                    textStyle={"font-size-sm fw-light gainsboro-color"}
                    readMeStyle={"font-size-sm fw-semibold"}
                  />
                </div>
              </div>
              <div className="px-1">
                <hr />
              </div>
            </>
          ))}
          {(notificationData?.read ?? []).map((items) => (
            <>
              <div className="d-flex flex-row align-items-center gap-2 w-100 px-1">
                <div className="d-flex flex-column w-100 gap-2">
                  <div className="d-flex flex-row align-items-center  justify-content-between">
                    <span className="font-size-sm fw-semibold">
                      {items.data.title}
                    </span>
                    <span style={{ fontSize: "0.65rem" }}>
                      {formatISOTimeSince(items.created_at)}
                    </span>
                  </div>
                 <div>
                   <TextDisplay
                    content={items.data.body || items.data.message}
                    maxLength={100}
                    textStyle={"font-size-sm fw-light gainsboro-color"}
                    readMeStyle={"font-size-sm fw-semibold"}
                  />
                 </div>
                </div>
              </div>
              <div className="px-1">
                <hr />
              </div>
            </>
          ))}
        </>
      )}
    </>
  );
}
