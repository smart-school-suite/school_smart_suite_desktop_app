import { Dot } from "lucide-react";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { Fragment, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { DateTimeInput } from "../../../components/FormComponents/InputComponents";
import { dateTimeValidationSchema } from "../../../utils/validation";
import {
  setPublicationType,
  setPublicationValue,
} from "../../../Slices/announcement/announcementSlice";
import { ModalButton } from "../../../components/DataTableComponents/ActionComponent";
import { Megaphone } from "lucide-react";
import UpdateDraftDiscardWarning from "../../../ModalContent/Announcement/UpdateDraftDiscardWarning";
import { useUpdateAnnouncementDraft } from "../../../hooks/announcement/useUpdateAnnouncementDraft";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import { parseLabelColor } from "@/utils/announcement/labelColor";
import T, { tr } from "../../../i18n/T";
function DraftAnnouncementReview({
  handleClose,
  currentStep,
  previousStep,
  fullStep,
  handleNavigate,
  drawerData,
}) {
  const { mutate: update, isPending } = useUpdateAnnouncementDraft(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const dispatch = useDispatch();
  const moduleState = useSelector(
    (state) => state.draftAnnouncement.updateDraftAnnouncement.draft,
  );
  const publishedAtRef = useRef();
  const content = moduleState?.content;

  const handleUpdate = () => {
    const payload = {
      announcement_id: drawerData?.id,
      title: content?.title?.value,
      content: content?.content?.value,
      status: moduleState?.publication?.type,
      published_at: moduleState?.publication?.schedule?.value,
      category_id: content?.category?.value?.id,
      label_id: content?.label?.value?.id,
      tag_ids: content?.tags?.value?.map((t) => ({ tag_id: t.id })),
      school_wide: moduleState?.audience?.types.includes("school_wide"),
      admin_audience: [
        {
          individual_ids:
            moduleState?.audience?.targeting?.administrators?.individualIds,
        },
      ],
      student_audience: [
        {
          individual_ids:
            moduleState?.audience?.targeting?.students?.individualIds,
          department_ids:
            moduleState?.audience?.targeting?.students?.criteria.departmentIds,
          specialty_ids:
            moduleState?.audience?.targeting?.students?.criteria.specialtyIds,
          level_ids:
            moduleState?.audience?.targeting?.students?.criteria.levelIds,
        },
      ],
      teacher_audience: [
        {
          individual_ids:
            moduleState?.audience?.targeting?.teachers?.individualIds,
          department_ids:
            moduleState?.audience?.targeting?.teachers?.criteria.departmentIds,
          specialty_ids:
            moduleState?.audience?.targeting?.teachers?.criteria.specialtyIds,
          level_ids:
            moduleState?.audience?.targeting?.teachers?.criteria.levelIds,
        },
      ],
    };

    clearFormError();
    update({ updateData: payload }, { onError: handleServerError });
  };
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Create Announcement</T></span>
        {moduleState.isDirty ? (
          <ModalButton
            action={{
              modalContent: UpdateDraftDiscardWarning,
            }}
            size={MODAL_SIZE.MD}
            rowData={{
              handleCloseDrawer: handleClose,
              announcement: drawerData,
            }}
            closeOnOutsideClick={false}
            closeOnEscape={false}
          >
            <CloseButton disabled={isPending} />
          </ModalButton>
        ) : (
          <CloseButton
            aria-label={tr("Close drawer")}
            onClick={() => {
              handleClose();
            }}
            disabled={isPending}
          />
        )}
      </div>
      <div className="d-flex flex-row justify-content-between px-2 pt-2 ">
        <div className="d-flex flex-column font-size-sm">
          <span className="fw-medium text-capitalize">
            <T>Review Your Announcement</T>
          </span>
          <p className="text-iron-400">
            <T>Everything looks ready. Review the details below before publishing.</T>
          </p>
        </div>
        <div className="d-flex flex-row align-items-center gap-1 fw-semibold text-capitalize font-size-sm">
          <span>step</span>
          <span>{currentStep}</span>
          <span>of</span>
          <span>{fullStep}</span>
          <span><T>Completed</T></span>
        </div>
      </div>
      <div
        className="drawer-content"
        style={{ background: "#f9f9f9", paddingBottom: "10rem" }}
      >
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3 pt-2 px-2 font-size-sm">
          <div className="d-flex flex-column gap-1">
            <span><T>Announcement Preview</T></span>
            <div
              className="card border-none border p-2 d-flex flex-column gap-3"
              style={{ borderRadius: "0.85rem" }}
            >
              <div className="d-flex flex-row align-items-center justify-content-between">
                <div className="d-flex flex-row align-items-center gap-1">
                  <div
                    style={{
                      width: "2.5rem",
                      height: "2.5rem",
                      display: "grid",
                      placeItems: "center",
                    }}
                    className="primary-background-50 rounded-2 text-primary-600"
                  >
                    <Megaphone size={20} />
                  </div>
                  <div className="d-flex flex-column">
                    <span className="fw-light text-iron-500">
                      {" "}
                      {content?.category?.value?.name}{" "}
                    </span>
                    <span className="font-size-sm fw-semibold">
                      {content?.title?.value}
                    </span>
                  </div>
                </div>
                <div
                  className="d-flex flex-row align-items-center px-2 rounded-pill "
                  style={{
                    background: parseLabelColor(content?.label?.value?.color).color_light ?? "",
                    color: parseLabelColor(content?.label?.value?.color).color_thick ?? "",
                  }}
                >
                  <span>{content?.label?.value?.name}</span>
                </div>
              </div>
              <HorizontalDashedLine
                dashed={false}
                color="#ccc"
                thickness={0.2}
              />
              <div className="d-flex flex-column">
                <p className="text-iron-400 fw-light">
                  {content?.content?.value}
                </p>
                <div className="d-flex flex-row align-items-center flex-wrap gap-2">
                  {content?.tags?.value?.map((tag, index) => (
                    <Fragment key={tag?.id}>
                      <span
                        className="primary-background-100 color-primary rounded-pill px-2"
                        style={{ fontSize: "0.7rem" }}
                      >
                        {tag?.name}
                      </span>
                    </Fragment>
                  ))}
                </div>
              </div>
              <HorizontalDashedLine
                dashed={false}
                color="#ccc"
                thickness={0.2}
              />
              <div className="d-flex flex-row align-items-center justify-content-end">
                <Button variant="secondary" onClick={() => handleNavigate(0)}>
                  <T>Edit</T>
                </Button>
              </div>
            </div>
          </div>

          <div className="d-flex flex-column gap-1">
            <span><T>Publication</T></span>
            <div className="d-flex flex-row align-items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`card shadow-sm p-2 d-flex flex-column gap-4 w-50  transition-all hover-bg-primary-50 hover-text-primary-500
                   ${moduleState?.publication?.type === "published" ? "bg-primary-50 text-primary-500 border-primary-500" : "border border-none "}
                  `}
                style={{
                  borderRadius: "0.75rem",
                  height: "14dvh",
                  cursor: "pointer",
                }}
                onClick={() =>
                  dispatch(
                    setPublicationType({
                      type: "published",
                    }),
                  )
                }
              >
                <span><T>Publish Immediately</T></span>
                <p
                  className={`p-0 m-0 mt-auto transition-all hover-text-primary-500
                     ${
                       moduleState?.publication?.type === "published"
                         ? "text-primary-500 "
                         : "text-iron-400"
                     }`}
                >
                  <T>The Announcement Will Become Visible As Soon As it is
                  published</T>
                </p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`card  shadow-sm p-2 d-flex flex-column gap-4 w-50  transition-all hover-bg-primary-50 hover-text-primary-500
                   ${moduleState?.publication?.type === "scheduled" ? "bg-primary-50 text-primary-500 border-primary-500 border-1" : "border border-none"}
                  `}
                style={{
                  borderRadius: "0.75rem",
                  height: "14dvh",
                  cursor: "pointer",
                }}
                onClick={() =>
                  dispatch(
                    setPublicationType({
                      type: "scheduled",
                    }),
                  )
                }
              >
                <span><T>Shedule For Later</T></span>
                <p
                  className={`p-0 m-0 mt-auto transition-all hover-text-primary-500
                     ${
                       moduleState?.publication?.type === "scheduled"
                         ? "text-primary-500 "
                         : "text-iron-400"
                     }`}
                >
                  <T>Choose A Date and time for the publication</T>
                </p>
              </motion.div>
            </div>
          </div>
          {moduleState?.publication?.type === "scheduled" && (
            <div className="d-flex flex-column gap-1">
              <span><T>Publication Date & Time</T></span>
              <DateTimeInput
                onChange={(value) =>
                  dispatch(
                    setPublicationValue({
                      field: "value",
                      value,
                    }),
                  )
                }
                onValidationChange={(value) =>
                  dispatch(
                    setPublicationValue({
                      field: "isValid",
                      value,
                    }),
                  )
                }
                value={moduleState?.publication?.schedule?.value}
                validationSchema={dateTimeValidationSchema({
                  required: true,
                  futureOrToday: true,
                  messages: {
                    required:
                      tr("Published Date and Time Required For Scheduled Announcements"),
                  },
                })}
                ref={publishedAtRef}
              />
            </div>
          )}
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => previousStep()} disabled={isPending}>
              <span><T>Back To Audience</T></span>
            </Button>
            {moduleState.isDirty && (
              <Button onClick={() => handleUpdate()} loading={isPending}><T>Update Draft</T></Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default DraftAnnouncementReview;
