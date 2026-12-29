import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";

/** Refreshes what an announcement save changes, and says what happened. */
export function afterAnnouncementSaved(queryClient, { status, announcementId } = {}) {
  queryClient.invalidateQueries({ queryKey: ["announcements"] });
  queryClient.invalidateQueries({ queryKey: ["announcement-summary"] });
  if (announcementId) {
    queryClient.invalidateQueries({ queryKey: ["announcement", announcementId] });
  }

  const message =
    status === "draft"
      ? { title: tr("Draft saved"), description: tr("You can finish and publish it from Drafts.") }
      : status === "scheduled"
        ? { title: tr("Announcement scheduled"), description: tr("It goes out to its audience at the time you chose.") }
        : { title: tr("Announcement published"), description: tr("Its audience can see it now.") };
  toast.custom(<ToastSuccess title={message.title} description={message.description} />);
}
