import DraftAnnouncementAudience from "../../../DrawerContent/Announcement/UpdateDraftAnnouncement/DraftAnnouncementAudience";
import DraftAnnouncementReview from "../../../DrawerContent/Announcement/UpdateDraftAnnouncement/DraftAnnouncementReview";
import DraftAnnouncementContent from "../../../DrawerContent/Announcement/UpdateDraftAnnouncement/DraftAnnouncementContent";
import { tr } from "../../../i18n/T";

export const UPDATE_DRAFT_ANNOUNCEMENT_STEP_FLOW = [
  {
    step: "ANNOUNCEMENT_CONTENT",
    get lable() { return tr("Announcement Content"); },
    component: DraftAnnouncementContent,
  },
  {
    step: "ANNOUNCEMENT_AUDIENCE",
    get lable() { return tr("Announcement Audience"); },
    component: DraftAnnouncementAudience,
  },
  {
    step: "REVIEW_ANNOUNCEMENT",
    get label() { return tr("Review Announcement"); },
    component: DraftAnnouncementReview,
  },
];
