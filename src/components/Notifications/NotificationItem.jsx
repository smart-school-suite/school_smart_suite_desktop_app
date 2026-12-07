import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, BookOpen, Building2, CalendarClock, CalendarDays, Check, DoorOpen, GraduationCap, Megaphone, Receipt, Trash2, Users, Vote, Wallet } from "lucide-react";
import { formatFullTime, formatNotificationTime, parseEmphasis, plainText } from "../../utils/notification/notifications";

const CATEGORY_ICON = {
  exam: GraduationCap,
  fee: Wallet,
  event: CalendarDays,
  announcement: Megaphone,
  timetable: CalendarClock,
  people: Users,
  election: Vote,
  structure: Building2,
  course: BookOpen,
  facility: DoorOpen,
  expense: Receipt,
  general: Bell,
};

/** Every notification animation stays at or under 140ms. */
export const NOTIF_MOTION = { duration: 0.14, ease: [0.2, 0, 0, 1] };

/**
 * One notification row: category icon, title, time, up to two lines of
 * message, and actions (mark as read, delete) that show on hover or focus.
 * Unread rows are tinted with a dot and a bolder title. It fades in, and
 * fades and collapses when removed (inside an AnimatePresence).
 *
 *   <NotificationItem item={{ id, title, message, category, createdAt, read }} now={Date.now()}
 *     onMarkRead={(id) => ...} onDelete={(id) => ...} />
 */
function NotificationItem({ item, now, onMarkRead, onDelete }) {
  const reduceMotion = useReducedMotion();
  const Icon = CATEGORY_ICON[item.category] ?? Bell;
  const unread = !item.read;
  const fullTime = formatFullTime(item.createdAt);
  const message = plainText(item.message);
  const transition = reduceMotion ? { duration: 0 } : NOTIF_MOTION;

  return (
    <motion.li
      className={`sss-notif-item ${unread ? "sss-notif-item--unread" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0, height: "auto" }}
      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0 }}
      transition={transition}
      style={{ overflow: "hidden" }}
    >
      <span className={`sss-notif-item__icon sss-notif-item__icon--${item.category}`} aria-hidden="true">
        <Icon size={15} strokeWidth={2} />
      </span>
      <div className="sss-notif-item__main">
        <div className="sss-notif-item__top">
          <span className="sss-notif-item__title" title={item.title}>
            {unread && <span className="visually-hidden">Unread: </span>}
            {item.title}
          </span>
          {item.createdAt !== null && (
            <time className="sss-notif-item__time" dateTime={new Date(item.createdAt).toISOString()} title={fullTime}>
              {formatNotificationTime(item.createdAt, now)}
            </time>
          )}
        </div>
        {message && (
          <p className="sss-notif-item__message" title={message}>
            {parseEmphasis(item.message).map((part, index) => (part.bold ? <strong key={index}>{part.text}</strong> : <span key={index}>{part.text}</span>))}
          </p>
        )}
      </div>

      <div className="sss-notif-item__side">
        {unread && <span className="sss-notif-item__dot" aria-hidden="true" />}
        <div className="sss-notif-item__actions">
          {unread && onMarkRead && (
            <button
              type="button"
              className="sss-notif-item__action"
              onClick={() => onMarkRead(item.id)}
              aria-label={`Mark "${item.title}" as read`}
              title="Mark as read"
            >
              <Check size={14} aria-hidden="true" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="sss-notif-item__action sss-notif-item__action--danger"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete "${item.title}"`}
              title="Delete"
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </motion.li>
  );
}

export default memo(NotificationItem);
