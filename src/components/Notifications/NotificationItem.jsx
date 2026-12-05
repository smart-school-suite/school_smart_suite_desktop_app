import { memo } from "react";
import { Bell, CalendarClock, CalendarDays, GraduationCap, Megaphone, Users, Vote, Wallet } from "lucide-react";
import { formatFullTime, formatNotificationTime, parseEmphasis, plainText } from "../../utils/notification/notifications";

const CATEGORY_ICON = {
  exam: GraduationCap,
  fee: Wallet,
  event: CalendarDays,
  announcement: Megaphone,
  timetable: CalendarClock,
  people: Users,
  election: Vote,
  general: Bell,
};

/**
 * One notification row: category icon, title, time, and up to two lines of
 * message. Unread rows are tinted with a dot and a bolder title.
 *
 *   <NotificationItem item={{ id, title, message, category, createdAt, read }} now={Date.now()} />
 */
function NotificationItem({ item, now }) {
  const Icon = CATEGORY_ICON[item.category] ?? Bell;
  const unread = !item.read;
  const fullTime = formatFullTime(item.createdAt);
  const message = plainText(item.message);

  return (
    <li className={`sss-notif-item ${unread ? "sss-notif-item--unread" : ""}`}>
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
      {unread && <span className="sss-notif-item__dot" aria-hidden="true" />}
    </li>
  );
}

export default memo(NotificationItem);
