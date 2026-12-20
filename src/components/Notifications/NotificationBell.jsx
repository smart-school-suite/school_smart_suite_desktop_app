import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Bell, CheckCheck, RotateCcw, Trash2, X } from "lucide-react";
import { useDarkMode } from "../../hooks/common/useDarkMode";
import { useGetNotifications } from "../../hooks/notification/useGetNotification";
import { useMarkAllNotificationsAsRead } from "../../hooks/notification/useMarkAllNotifcationAsRead";
import { useDeleteAllNotifications, useDeleteNotification, useMarkNotificationAsRead } from "../../hooks/notification/useNotificationActions";
import { badgeLabel, groupByDay, normalizeNotifications } from "../../utils/notification/notifications";
import { Drawer } from "../drawer/Drawer";
import EmptyState from "../errors/EmptyState";
import { HEAD_ACTION, HEAD_ACTION_SIZE, headActionTone } from "../NavBars/headAction";
import NotificationItem, { NOTIF_MOTION } from "./NotificationItem";
import Button from "../Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import { translateServer } from "../../i18n/serverText";
import { tr } from "../../i18n/T";
const CONFIRM_RESET_MS = 3000;

/** Current time, refreshed every minute while `active`, so "5 min ago" stays right. */
function useNow(active) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
}

const serverMessage = (error) => translateServer(error?.response?.data?.message) || tr("Check your connection and try again.");

/**
 * Header bell with an unread badge. It opens a right-hand drawer listing
 * notifications by day (All / Unread), newest first, where each one can be
 * marked as read or deleted, and the whole list cleared.
 *
 * Read state: unread items stay highlighted while the drawer is open, and are
 * marked as read when it closes (or straight away, one by one or all at once).
 */
export default function NotificationBell() {
  const dark = useDarkMode();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const now = useNow(open);

  const { data, isPending, isError, error, refetch, isRefetching } = useGetNotifications();
  const { mutate: markAllRead, isPending: isMarking } = useMarkAllNotificationsAsRead();
  const { mutate: markRead } = useMarkNotificationAsRead();
  const { mutate: remove, isError: removeFailed, reset: resetRemove } = useDeleteNotification();
  const { mutate: clearAll, isPending: isClearing, isError: clearFailed, reset: resetClear } = useDeleteAllNotifications();

  const items = useMemo(() => normalizeNotifications(data?.data), [data]);
  const unreadCount = useMemo(() => items.reduce((count, item) => count + (item.read ? 0 : 1), 0), [items]);
  const unreadRef = useRef(unreadCount);
  unreadRef.current = unreadCount;

  // "Clear all" asks once more; the question goes away after a few seconds.
  useEffect(() => {
    if (!confirmClear) return undefined;
    const id = window.setTimeout(() => setConfirmClear(false), CONFIRM_RESET_MS);
    return () => window.clearTimeout(id);
  }, [confirmClear]);

  const close = useCallback(() => {
    setOpen(false);
    if (unreadRef.current > 0) markAllRead();
    setFilter("all");
    setConfirmClear(false);
    resetRemove();
    resetClear();
  }, [markAllRead, resetRemove, resetClear]);

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    clearAll();
  };

  const triggerLabel = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications";

  return (
    <>
      <button
        type="button"
        className={`${HEAD_ACTION} ${headActionTone(dark)} p-0 position-relative ${open ? "sss-notif-trigger--open" : ""}`}
        style={HEAD_ACTION_SIZE}
        aria-label={triggerLabel}
        title={triggerLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <Bell size={15} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className={`sss-notif-badge ${dark ? "sss-notif-badge--dark" : ""}`} aria-hidden="true">
            {badgeLabel(unreadCount)}
          </span>
        )}
      </button>

      <Drawer isOpen={open} onClose={close} placement="right" size={DRAWER_SIZE.MD} showHeader={false} duration={NOTIF_MOTION.duration}>
        <div className={`sss-notif ${dark ? "sss-notif--dark" : ""}`} aria-labelledby="sss-notif-title">
          <header className="sss-notif__head">
            <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
              <Bell size={15} className="flex-shrink-0 text-iron-500" aria-hidden="true" />
              <h2 id="sss-notif-title" className="sss-notif__title">
                Notifications
              </h2>
              {unreadCount > 0 && <span className="sss-notif__count">{unreadCount} new</span>}
            </div>
            <button type="button" className="sss-notif__close" onClick={close} aria-label="Close notifications">
              <X size={15} aria-hidden="true" />
            </button>
          </header>

          {items.length > 0 && (
            <div className="sss-notif__toolbar">
              <div className="sss-notif__tabs" role="group" aria-label="Show notifications">
                {[
                  { key: "all", label: "All", count: items.length },
                  { key: "unread", label: "Unread", count: unreadCount },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`sss-notif__tab ${filter === tab.key ? "sss-notif__tab--active" : ""}`}
                    aria-pressed={filter === tab.key}
                    onClick={() => setFilter(tab.key)}
                  >
                    {tab.label}
                    <span className="sss-notif__tab-count">{tab.count}</span>
                  </button>
                ))}
              </div>
              <div className="sss-notif__actions">
                {unreadCount > 0 && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => markAllRead()}
                    disabled={isMarking}
                  >
                    <CheckCheck size={14} aria-hidden="true" />
                    Mark all read
                  </Button>
                )}
                <Button
                  variant={confirmClear ? "soft" : "ghost"}
                  size="sm"
                  danger
                  icon={Trash2}
                  onClick={handleClear}
                  onBlur={() => setConfirmClear(false)}
                  disabled={isClearing}
                  aria-live="polite"
                >
                  {confirmClear ? "Delete all?" : "Clear all"}
                </Button>
              </div>
            </div>
          )}

          <div className="sss-notif__body" aria-busy={isPending || isRefetching}>
            {(removeFailed || clearFailed) && (
              <div className="sss-notif__banner" role="alert">
                <span>{clearFailed ? "Couldn't clear your notifications." : "Couldn't delete that notification."} It's back in the list.</span>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    resetRemove();
                    resetClear();
                  }}
                >
                  Dismiss
                </Button>
              </div>
            )}
            <NotificationContent
              items={items}
              filter={filter}
              now={now}
              isPending={isPending}
              isError={isError}
              error={error}
              isRefetching={isRefetching}
              onRetry={() => refetch()}
              onShowAll={() => setFilter("all")}
              onMarkRead={markRead}
              onDelete={remove}
            />
          </div>
        </div>
      </Drawer>
    </>
  );
}

function NotificationContent({ items, filter, now, isPending, isError, error, isRefetching, onRetry, onShowAll, onMarkRead, onDelete }) {
  const visible = useMemo(() => (filter === "unread" ? items.filter((item) => !item.read) : items), [items, filter]);
  const groups = useMemo(() => groupByDay(visible, now), [visible, now]);

  if (isPending) return <NotificationSkeleton />;

  // Nothing loaded at all: show the error. If an earlier list is cached, keep it and show a banner instead.
  if (isError && items.length === 0) {
    return <PanelState mascot="error" title="Couldn't load notifications" description={serverMessage(error)} onRetry={onRetry} retrying={isRefetching} />;
  }

  return (
    <>
      {isError && (
        <div className="sss-notif__banner" role="alert">
          <span>Couldn't refresh notifications.</span>
          <Button variant="link" size="sm" onClick={onRetry} disabled={isRefetching}>
            <RotateCcw size={13} aria-hidden="true" />
            Retry
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <PanelState mascot="empty" title="No notifications" description="Updates about exams, fees, events, announcements and changes other admins make will appear here." />
      ) : visible.length === 0 ? (
        <PanelState
          mascot="empty"
          title="You're all caught up"
          description="There are no unread notifications."
          action={
            <Button variant="link" size="sm" onClick={onShowAll}>
              Show all notifications
            </Button>
          }
        />
      ) : (
        groups.map((group) => (
          <section key={group.key} className="sss-notif__group" aria-labelledby={`sss-notif-group-${group.key}`}>
            <h3 id={`sss-notif-group-${group.key}`} className="sss-notif__group-title">
              {group.label}
            </h3>
            <ul className="sss-notif__list">
              <AnimatePresence initial={false}>
                {group.items.map((item) => (
                  <NotificationItem key={item.id} item={item} now={now} onMarkRead={onMarkRead} onDelete={onDelete} />
                ))}
              </AnimatePresence>
            </ul>
          </section>
        ))
      )}
    </>
  );
}

function PanelState({ mascot, title, description, onRetry, retrying = false, action }) {
  return (
    <div className="sss-notif__state">
      <EmptyState
        mascot={mascot}
        title={title}
        description={description}
        height="15rem"
        mascotHeight="4.5rem"
        actions={
          onRetry ? (
            <Button icon={RotateCcw} onClick={retrying ? undefined : onRetry}>
              {retrying ? "Retrying…" : "Try again"}
            </Button>
          ) : (
            action
          )
        }
      />
    </div>
  );
}

function NotificationSkeleton() {
  return (
    <ul className="sss-notif__list" aria-label="Loading notifications">
      {[0, 1, 2, 3].map((row) => (
        <li key={row} className="sss-notif-item sss-notif-item--skeleton" aria-hidden="true">
          <span className="sss-notif-item__icon sss-notif-skeleton" />
          <div className="sss-notif-item__main gap-2">
            <span className="sss-notif-skeleton" style={{ width: `${60 - row * 6}%`, height: 10 }} />
            <span className="sss-notif-skeleton" style={{ width: "90%", height: 8 }} />
            <span className="sss-notif-skeleton" style={{ width: "70%", height: 8 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
