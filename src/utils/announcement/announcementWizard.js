import { unsetAudienceGroup } from "../../components/CreationFlow/AudienceOption";
import { isRichTextEmpty } from "../richText/richText";
import { tr } from "../../i18n/T";

/**
 * The create / edit-draft announcement drawer: the request body it sends, and
 * what still stops an announcement from being published.
 */

export const MESSAGE_STEP = 0;
export const AUDIENCE_STEP = 1;

const ids = (items) => (items ?? []).map((item) => item?.id ?? item).filter(Boolean);

/** The create / draft-update request body. `status`: draft, published or scheduled. */
export function buildAnnouncementPayload(moduleState, { status }) {
  const content = moduleState?.content;
  const audience = moduleState?.audience;
  const targeting = audience?.targeting;
  const message = content?.content?.value;
  const payload = {
    title: String(content?.title?.value ?? "").trim() || null,
    content: isRichTextEmpty(message) ? null : message,
    status,
    published_at: status === "scheduled" ? moduleState?.publication?.schedule?.value || null : null,
    category_id: content?.category?.value?.id || null,
    label_id: content?.label?.value?.id || null,
    tag_ids: (content?.tags?.value ?? []).map((tag) => ({ tag_id: tag?.id })),
    school_wide: audience?.types?.includes("school_wide") ?? false,
    // A group that is not ticked sends nobody, even if people were picked in it before.
    admin_audience: [
      {
        individual_ids: audience?.types?.includes("schoolAdmins") ? targeting?.administrators?.individualIds ?? [] : [],
      },
    ],
    student_audience: [audienceBlock(audience, "students")],
    teacher_audience: [audienceBlock(audience, "teachers")],
  };
  if (moduleState?.draftAnnouncementId) {
    payload.announcement_id = moduleState.draftAnnouncementId;
  }
  return payload;
}

function audienceBlock(audience, key) {
  const group = audience?.types?.includes(key) ? audience?.targeting?.[key] : null;
  return {
    individual_ids: group?.individualIds ?? [],
    department_ids: ids(group?.criteria?.departmentIds),
    specialty_ids: ids(group?.criteria?.specialtyIds),
    level_ids: ids(group?.criteria?.levelIds),
  };
}

/** True when there is at least one detail worth saving as a draft. */
export function hasAnnouncementDraftContent(moduleState) {
  const content = moduleState?.content ?? {};
  return (
    String(content?.title?.value ?? "").trim() !== "" ||
    !isRichTextEmpty(content?.content?.value) ||
    Boolean(content?.category?.value?.id) ||
    Boolean(content?.label?.value?.id) ||
    (content?.tags?.value ?? []).length > 0 ||
    (moduleState?.audience?.types ?? []).length > 0
  );
}

/** Problem with the audience, as { title, message }, or null when it is complete. */
export function validateAnnouncementAudience(audience) {
  switch (unsetAudienceGroup(audience)) {
    case "none":
      return {
        title: tr("Audience Required"),
        message: tr("Choose who the announcement is for, or send it to the whole school."),
      };
    case "students":
      return {
        title: tr("Students Not Chosen"),
        message: tr("Choose which students receive the announcement."),
      };
    case "teachers":
      return {
        title: tr("Teachers Not Chosen"),
        message: tr("Choose which teachers receive the announcement."),
      };
    case "schoolAdmins":
      return {
        title: tr("Administrators Not Chosen"),
        message: tr("Choose the administrators who receive the announcement."),
      };
    default:
      return null;
  }
}

/** What still stops publishing, each with the step that fixes it. */
export function getMissingForPublish(moduleState) {
  const content = moduleState?.content ?? {};
  const missing = [];
  if (String(content?.title?.value ?? "").trim() === "") missing.push({ label: tr("Title"), step: MESSAGE_STEP });
  if (isRichTextEmpty(content?.content?.value)) missing.push({ label: tr("Message"), step: MESSAGE_STEP });
  if (!content?.category?.value?.id) missing.push({ label: tr("Category"), step: MESSAGE_STEP });
  if (!content?.label?.value?.id) missing.push({ label: tr("Label"), step: MESSAGE_STEP });
  if (validateAnnouncementAudience(moduleState?.audience)) missing.push({ label: tr("Audience"), step: AUDIENCE_STEP });
  return missing;
}
