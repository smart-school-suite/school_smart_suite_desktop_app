import EventAudience from "../../../DrawerContent/SchoolEvent/CreateSchoolEvent/EventAudience";
import EventContent from "../../../DrawerContent/SchoolEvent/CreateSchoolEvent/EventContent";
import EventImages from "../../../DrawerContent/SchoolEvent/CreateSchoolEvent/EventImages";
import EventReview from "../../../DrawerContent/SchoolEvent/CreateSchoolEvent/EventReview";
import { tr } from "../../../i18n/T";
export const CREATE_SCHOOL_EVENT_STEP_FLOW = [
  {
    step: "SCHOOL_EVENT_CONTENT",
    get label() { return tr("Details"); },
    shortLabel: "Content",
    component: EventContent,
  },
  {
    step: "SCHOOL_EVENT_IMAGES",
    get label() { return tr("Images"); },
    shortLabel: "Images",
    component: EventImages,
  },
  {
    step: "SCHOOL_EVENT_AUDIENCE",
    get label() { return tr("Invitees"); },
    shortLabel: "Invitees",
    component: EventAudience,
  },
  {
    step: "REVIEW_SCHOOL_EVENT",
    get label() { return tr("Review"); },
    shortLabel: "Review",
    component: EventReview,
  },
];
