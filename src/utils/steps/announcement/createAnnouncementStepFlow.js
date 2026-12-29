import AnnouncementReview from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementReview";
import AnnouncementAudience from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementAudience";
import AnnouncementContent from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementContent";
import { tr } from "../../../i18n/T";

// The create / edit-draft announcement drawer, in order.
export const CREATE_ANNOUNCEMENT_STEP_FLOW = [
  {
    step: "ANNOUNCEMENT_CONTENT",
    get label() { return tr("Message"); },
    component: AnnouncementContent,
  },
  {
    step: "ANNOUNCEMENT_AUDIENCE",
    get label() { return tr("Audience"); },
    component: AnnouncementAudience,
  },
  {
    step: "REVIEW_ANNOUNCEMENT",
    get label() { return tr("Review"); },
    component: AnnouncementReview,
  },
];
