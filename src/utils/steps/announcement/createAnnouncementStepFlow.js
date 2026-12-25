import AnnouncementReview from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementReview";
import AnnouncementAudience from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementAudience";
import AnnouncementContent from "../../../DrawerContent/Announcement/CreateAnnouncement/AnnouncementContent";
import { tr } from "../../../i18n/T";

export const CREATE_ANNOUNCEMENT_STEP_FLOW = [
  {
    step: "ANNOUNCEMENT_CONTENT",
    get lable() { return tr("Announcement Content"); },
    component: AnnouncementContent,
  },
  {
    step: "ANNOUNCEMENT_AUDIENCE",
    get lable() { return tr("Announcement Audience"); },
    component: AnnouncementAudience,
  },
  {
    step: "REVIEW_ANNOUNCEMENT",
    get label() { return tr("Review Announcement"); },
    component: AnnouncementReview,
  },
];
