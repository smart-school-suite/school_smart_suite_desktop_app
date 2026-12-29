import { Info, ShieldAlert, Tag, TriangleAlert } from "lucide-react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setAnnouncementContent } from "../../../Slices/announcement/announcementSlice";
import CustomDropdown, { MultiSelectDropdown } from "../../../components/Dropdowns/Dropdowns";
import { TextInput } from "../../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../../components/FormComponents/RichTextEditor/RichTextEditor";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { WizardStepFooter, WizardStepIntro } from "../../../components/CreationFlow/WizardSteps";
import Button from "../../../components/Buttons/Button";
import { useGetAnnouncementCategories } from "../../../hooks/announcement/useGetAnnouncementCategories";
import { useGetAnnouncementLabels } from "../../../hooks/announcement/useGetAnnouncementLabels";
import { useGetAnnouncementTags } from "../../../hooks/announcement/useGetAnnouncementTags";
import { useFormError } from "../../../hooks/form/useFormError";
import { allFieldsValid } from "../../../utils/functions";
import { freeTextSchema, textareaSchema } from "../../../utils/validation";
import { parseLabelColor } from "../../../utils/announcement/labelColor";
import { AnnouncementWizardCancel, AnnouncementWizardHeader } from "./AnnouncementWizardHeader";
import "../../../styles/formLayout.css";
import T, { tr } from "../../../i18n/T";

export const MAX_ANNOUNCEMENT_TAGS = 5;

// The labels the school starts with; any other label gets a plain tag icon.
const LABEL_LOOK = {
  info: { icon: Info, get description() { return tr("General information"); } },
  important: { icon: TriangleAlert, get description() { return tr("Needs attention"); } },
  urgent: { icon: ShieldAlert, get description() { return tr("Requires prompt action"); } },
};
const LABEL_ORDER = ["info", "important", "urgent"];
// "all" is the apps' everything filter tab, not a label an announcement can have.
const isAssignable = (label) => String(label?.name ?? "").toLowerCase() !== "all";

function Field({ label, hint, children }) {
  return (
    <div className="d-flex flex-column gap-1">
      <label className="font-size-sm">
        {label} {hint && <span className="text-iron-400">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

/** How urgent the announcement is, as a row of radio cards in each label's colour. */
function LabelChoice({ labels, value, onChange, isLoading }) {
  if (isLoading) {
    return (
      <div className="d-flex flex-row gap-3">
        {[...Array(3)].map((_, index) => (
          <RectangleSkeleton key={index} className="flex-fill" height="3.25rem" />
        ))}
      </div>
    );
  }
  const ordered = labels.filter(isAssignable).sort(
    (a, b) => rank(a.name) - rank(b.name) || String(a.name).localeCompare(String(b.name)),
  );
  return (
    <div role="radiogroup" aria-label={tr("Label")} className="d-flex flex-row gap-3">
      {ordered.map((label) => {
        const isSelected = value === label.id;
        const look = LABEL_LOOK[label.name] ?? { icon: Tag };
        const Icon = look.icon;
        const color = parseLabelColor(label.color);
        return (
          <button
            key={label.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(label)}
            // Bootstrap's .border is !important, so a picked label sets its own border.
            className={`rounded-3 p-2 d-flex flex-column gap-1 text-start ${
              isSelected ? "bg-primary-50" : "border bg-transparent"
            }`}
            style={{
              cursor: "pointer",
              color: "inherit",
              // equal widths, whatever the label's name
              flex: "1 1 0",
              minWidth: 0,
              border: isSelected ? "1px solid var(--primary-color-500)" : undefined,
              transition: "background-color 140ms ease, border-color 140ms ease",
            }}
          >
            <span className="d-flex flex-row align-items-center gap-2">
              <span
                className="d-grid rounded-2 flex-shrink-0"
                style={{
                  width: "1.4rem",
                  height: "1.4rem",
                  placeItems: "center",
                  background: color.color_light,
                  color: color.color_thick,
                }}
                aria-hidden="true"
              >
                <Icon size={13} strokeWidth={2} />
              </span>
              <span className="fw-semibold text-capitalize text-truncate">{label.name}</span>
            </span>
            {look.description && (
              <span className="font-size-xs text-iron-500 text-truncate">{look.description}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

const rank = (name) => {
  const index = LABEL_ORDER.indexOf(name);
  return index === -1 ? LABEL_ORDER.length : index;
};

function AnnouncementContent({ handleClose, nextStep }) {
  const { formError, errorBannerRef, setClientError, clearFormError } = useFormError();
  const dispatch = useDispatch();
  const titleRef = useRef();
  const contentRef = useRef();
  const tagRef = useRef();
  const categoryRef = useRef();
  const content = useSelector((state) => state.announcement.createAnnouncement.content);
  const { data: category, isLoading: isCategoryLoading } = useGetAnnouncementCategories();
  const { data: tags, isLoading: isTagLoading } = useGetAnnouncementTags();
  const { data: labels, isLoading: isLabelLoading } = useGetAnnouncementLabels();

  const setField = (field, payload) =>
    dispatch(setAnnouncementContent({ field, actionType: "createAnnouncement", ...payload }));

  const handleNext = async () => {
    clearFormError();
    const checks = {
      title: await titleRef.current.triggerValidation(),
      content: await contentRef.current.triggerValidation(),
      category: await categoryRef.current.triggerValidation(),
      tags: await tagRef.current.triggerValidation(),
    };
    if (!allFieldsValid(checks)) {
      setClientError(tr("Almost there"), tr("Check the highlighted fields."));
      return;
    }
    if (!content?.label?.value?.id) {
      setClientError(tr("Label Required"), tr("Choose how urgent the announcement is: info, important or urgent."));
      return;
    }
    nextStep();
  };

  return (
    <>
      <AnnouncementWizardHeader handleClose={handleClose} />
      <WizardStepIntro
        title={tr("Write the announcement")}
        description={tr("What it says, how urgent it is and where it is filed.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-2" />
        <div className="form-layout gap-3">
          <div className="form-layout__section gap-3">
            <span className="form-layout__heading" style={{ marginBottom: "-0.5rem" }}><T>Message</T></span>
            <Field label={tr("Title")}>
              <TextInput
                onChange={(value) => setField("title", { value })}
                onValidationChange={(isValid) => setField("title", { isValid })}
                validationSchema={freeTextSchema({
                  label: tr("Title"),
                  min: 3,
                  max: 150,
                  messages: { required: tr("Announcement Title Required") },
                })}
                value={content?.title?.value}
                placeholder={tr("e.g. Exam timetable for semester 2")}
                ref={titleRef}
              />
            </Field>
            <Field label={tr("Message")}>
              <RichTextEditor
                onChange={(value) => setField("content", { value })}
                onValidationChange={(isValid) => setField("content", { isValid })}
                value={content?.content?.value}
                placeholder={tr("Write what people need to know")}
                minHeight={200}
                validationSchema={textareaSchema({
                  min: 10,
                  max: 5000,
                  required: true,
                  messages: {
                    required: tr("Announcement Message Required"),
                    min: tr("The message must be at least 10 characters long."),
                    max: tr("The message must not exceed 5000 characters."),
                  },
                })}
                ref={contentRef}
              />
            </Field>
          </div>
          <div className="form-layout__section gap-3">
            <span className="form-layout__heading" style={{ marginBottom: "-0.5rem" }}><T>Details</T></span>
            <Field label={tr("Label")}>
              <LabelChoice
                labels={labels?.data ?? []}
                value={content?.label?.value?.id}
                onChange={(label) => {
                  clearFormError();
                  setField("label", { value: label });
                }}
                isLoading={isLabelLoading}
              />
            </Field>
            <div className="d-flex flex-row gap-3">
              <div className="w-50">
                <Field label={tr("Category")}>
                  <CustomDropdown
                    data={category?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="up"
                    onSelect={(value) =>
                      setField("category", { value: category?.data?.find((g) => g.id === value.id) || {} })
                    }
                    placeholder={tr("Select Announcement Category")}
                    error={content?.category?.error}
                    isLoading={isCategoryLoading}
                    errorMessage={tr("Announcement Category Required")}
                    onError={(msg) => setField("category", { error: msg })}
                    ref={categoryRef}
                    value={content?.category?.value?.id}
                  />
                </Field>
              </div>
              <div className="w-50">
                <Field label={tr("Tags")} hint={tr("up to 5")}>
                  <MultiSelectDropdown
                    data={tags?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="up"
                    isLoading={isTagLoading}
                    placeholder={tr("Select Tags")}
                    errorMessage={tr("Announcement Tags Required")}
                    onSelect={(selectedIds) => {
                      if (selectedIds.length > MAX_ANNOUNCEMENT_TAGS) {
                        setClientError(tr("Max Amount Reached"), tr("You can only select from 1 - 5 tags maximum"));
                        return;
                      }
                      setField("tags", {
                        value: tags?.data.filter((t) => selectedIds.some((id) => id.id == t.id)),
                      });
                    }}
                    onError={(error) => setField("tags", { error })}
                    error={content?.tags?.error}
                    ref={tagRef}
                    value={content?.tags?.value}
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
      </div>
      <WizardStepFooter
        start={<AnnouncementWizardCancel handleClose={handleClose} />}
        end={<Button onClick={() => handleNext()}><T>Next</T></Button>}
      />
    </>
  );
}
export default AnnouncementContent;
