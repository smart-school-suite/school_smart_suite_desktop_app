import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { Bell, CheckCheck, RotateCcw } from "lucide-react";
import { useDarkMode } from "../../hooks/common/useDarkMode";
import { useEscapeKey } from "../../hooks/common/useEscapeKey";
import { useGetNotifications } from "../../hooks/notification/useGetNotification";
import { useMarkAllNotificationsAsRead } from "../../hooks/notification/useMarkAllNotifcationAsRead";
import { badgeLabel, groupByDay, normalizeNotifications } from "../../utils/notification/notifications";
import EmptyState, { EmptyStateButton } from "../errors/EmptyState";
import ErrorBoundary from "../errors/ErrorBoundary";
import { HEAD_ACTION, HEAD_ACTION_SIZE, headActionTone } from "../NavBars/headAction";
import NotificationItem from "../Notifications/NotificationItem";

const MAX_PANEL_HEIGHT = 560;
const MIN_PANEL_HEIGHT = 240;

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

const serverMessage = (error) => error?.response?.data?.message || "Check your connection and try again.";

/**
 * Header bell with an unread badge. It opens a panel listing notifications
 * grouped by day (All / Unread), newest first.
 *
 * Read state: unread items stay highlighted while the panel is open, and are
 * marked as read when it closes (or straight away with "Mark all as read").
 */
function NotificationDropdown() {
  const dark = useDarkMode();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const now = useNow(open);

  const { data, isPending, isError, error, refetch, isRefetching } = useGetNotifications();
  const { mutate: markAllRead, isPending: isMarking } = useMarkAllNotificationsAsRead();

  const items = useMemo(() => normalizeNotifications(data?.data), [data]);
  const unreadCount = useMemo(() => items.reduce((count, item) => count + (item.read ? 0 : 1), 0), [items]);
  const unreadRef = useRef(unreadCount);
  unreadRef.current = unreadCount;

  const handleOpenChange = useCallback(
    (next) => {
      setOpen(next);
      if (!next) {
        if (unreadRef.current > 0) markAllRead();
        setFilter("all");
      }
    },
    [markAllRead]
  );

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: handleOpenChange,
    placement: "bottom-end",
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = `${Math.max(MIN_PANEL_HEIGHT, Math.min(MAX_PANEL_HEIGHT, availableHeight))}px`;
        },
      }),
    ],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context, { escapeKey: false }),
    useRole(context, { role: "dialog" }),
  ]);
  useEscapeKey(() => handleOpenChange(false), open);

  const triggerLabel = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications";

  return (
    <>
      <button
        type="button"
        ref={refs.setReference}
        className={`${HEAD_ACTION} ${headActionTone(dark)} p-0 position-relative ${open ? "sss-notif-trigger--open" : ""}`}
        style={HEAD_ACTION_SIZE}
        aria-label={triggerLabel}
        title={triggerLabel}
        {...getReferenceProps()}
      >
        <Bell size={15} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className={`sss-notif-badge ${dark ? "sss-notif-badge--dark" : ""}`} aria-hidden="true">
            {badgeLabel(unreadCount)}
          </span>
        )}
      </button>

      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false} initialFocus={refs.floating} returnFocus>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              className={`sss-notif ${dark ? "sss-notif--dark" : ""}`}
              aria-labelledby="sss-notif-title"
              tabIndex={-1}
              {...getFloatingProps()}
            >
              <header className="sss-notif__head">
                <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                  <h2 id="sss-notif-title" className="sss-notif__title">
                    Notifications
                  </h2>
                  {unreadCount > 0 && <span className="sss-notif__count">{unreadCount} new</span>}
                </div>
                {unreadCount > 0 && (
                  <button type="button" className="sss-notif__link" onClick={() => markAllRead()} disabled={isMarking}>
                    <CheckCheck size={14} aria-hidden="true" />
                    Mark all as read
                  </button>
                )}
              </header>

              {items.length > 0 && (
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
              )}

              <div className="sss-notif__body" aria-busy={isPending || isRefetching}>
                <ErrorBoundary
                  resetKeys={[open, data]}
                  fallback={({ reset }) => (
                    <PanelState mascot="error" title="Couldn't show notifications" description="Something went wrong while displaying this list." onRetry={reset} />
                  )}
                >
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
                  />
                </ErrorBoundary>
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}

export default NotificationDropdown;

function NotificationContent({ items, filter, now, isPending, isError, error, isRefetching, onRetry, onShowAll }) {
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
          <button type="button" className="sss-notif__link" onClick={onRetry} disabled={isRefetching}>
            <RotateCcw size={13} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <PanelState mascot="empty" title="No notifications yet" description="Updates about exams, fees, events and announcements will appear here." />
      ) : visible.length === 0 ? (
        <PanelState
          mascot="empty"
          title="You're all caught up"
          description="There are no unread notifications."
          action={
            <button type="button" className="sss-notif__link" onClick={onShowAll}>
              Show all notifications
            </button>
          }
        />
      ) : (
        groups.map((group) => (
          <section key={group.key} className="sss-notif__group" aria-labelledby={`sss-notif-group-${group.key}`}>
            <h3 id={`sss-notif-group-${group.key}`} className="sss-notif__group-title">
              {group.label}
            </h3>
            <ul className="sss-notif__list">
              {group.items.map((item) => (
                <NotificationItem key={item.id} item={item} now={now} />
              ))}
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
            <EmptyStateButton icon={RotateCcw} onClick={retrying ? undefined : onRetry}>
              {retrying ? "Retrying…" : "Try again"}
            </EmptyStateButton>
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
