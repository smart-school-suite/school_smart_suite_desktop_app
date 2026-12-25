import { MODAL_SIZE } from "@/constants/ui";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Info, ShieldAlert, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AnnouncementDiscardWarning from "../../../ModalContent/Announcement/AnnouncementDiscardWarning";
import { resetCreateAnnouncement, setAnnouncementContent } from "../../../Slices/announcement/announcementSlice";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { ModalButton } from "../../../components/DataTableComponents/ActionComponent";
import CustomDropdown, {
  MultiSelectDropdown,
} from "../../../components/Dropdowns/Dropdowns";
import {
  TextAreaInput,
  TextInput,
} from "../../../components/FormComponents/InputComponents";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useGetAnnouncementCategories } from "../../../hooks/announcement/useGetAnnouncementCategories";
import { useGetAnnouncementLabels } from "../../../hooks/announcement/useGetAnnouncementLabels";
import { useGetAnnouncementTags } from "../../../hooks/announcement/useGetAnnouncementTags";
import { useFormError } from "../../../hooks/form/useFormError";
import { allFieldsValid } from "../../../utils/functions";
import {
  textareaSchema,
  titleSchema
} from "../../../utils/validation";
import T, { tr } from "../../../i18n/T";
function AnnouncementContent({ handleClose, currentStep, nextStep, fullStep }) {
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError();
  const dispatch = useDispatch();
  const titleRef = useRef();
  const contentRef = useRef();
  const tagRef = useRef();
  const categoryRef = useRef();
  const [errors, setErrors] = useState(null);
  const moduleState = useSelector(
    (state) => state.announcement.createAnnouncement,
  );
  const { data: category, isLoading: isCategoryLoading } =
    useGetAnnouncementCategories();
  const { data: tags, isLoading: isTagLoading } = useGetAnnouncementTags();
  const { data: labels, isLoading: isLabelLoading } =
    useGetAnnouncementLabels();

  const handlePrevalidation = async () => {
    const title = await titleRef.current.triggerValidation();
    const content = await contentRef.current.triggerValidation();
    const tag = await tagRef.current.triggerValidation();
    const category = await categoryRef.current.triggerValidation();
    return {
      title,
      content,
      tag,
      category,
    };
  };

  const handleNext = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setErrors({
        title: tr("Invalid Fields"),
        message:
          tr("Some Fields are invalid please ensure that all fields are valid before proceeding to the next step"),
      });
      return;
    }
    if (!moduleState?.content?.label?.value?.id) {
      setErrors({
        title: tr("Announcement Label Required"),
        message:
          tr("Announcement Label Required, You must select atleast one label before proceeding to the next step"),
      });
      return;
    }
    nextStep();
  };
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Create Announcement</T> </span>
        {moduleState.isDirty ? (
          <ModalButton
            action={{
              modalContent: AnnouncementDiscardWarning,
            }}
            size={MODAL_SIZE.MD}
            rowData={{ handleCloseDrawer: handleClose }}
            closeOnOutsideClick={false}
            closeOnEscape={false}
          >
            <CloseButton />
          </ModalButton>
        ) : (
          <CloseButton
            aria-label={tr("Close drawer")}
            onClick={() => {
              handleClose();
              dispatch(resetCreateAnnouncement());
            }}
          />
        )}
      </div>
      <div className="d-flex flex-row align-items-center justify-content-between font-size-sm px-2 pt-2">
        <div className="d-flex flex-column">
          <span className="fw-medium"><T>Announcement content</T></span>
          <p className="text-iron-400">
            <T>Give your announcement a clear identity and message.</T>
          </p>
        </div>
        <div className="d-flex flex-row align-items-center gap-1 fw-semibold text-capitalize">
          <span>step</span>
          <span>{currentStep}</span>
          <span>of</span>
          <span>{fullStep}</span>
          <span><T>Completed</T></span>
        </div>
      </div>
      {errors && (
        <div className="p-2">
          <div className="bg-red-50 text-red-800 font-size-sm rounded-2 px-2 py-1">
            <div className="d-flex flex-row align-items-center justify-content-between">
              <span className="fw-semibold">{errors?.title}</span>
              <CloseButton
                aria-label={tr("Close drawer")}
                onClick={() => {
                  setErrors(null);
                }}
              />
            </div>
            <ul>
              <li>
                <p>{errors?.message}</p>
              </li>
            </ul>
          </div>
        </div>
      )}
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Category</T></span>
            <CustomDropdown
              data={category?.data || []}
              displayKey={["name"]}
              valueKey={["id"]}
              direction="up"
              onSelect={(value) => {
                dispatch(
                  setAnnouncementContent({
                    field: "category",
                    actionType: "createAnnouncement",
                    value: category?.data?.find((g) => g.id === value.id) || {},
                  }),
                );
              }}
              placeholder={tr("Select Announcement Category")}
              error={moduleState.content.category.error}
              isLoading={isCategoryLoading}
              errorMessage={tr("Announcement Category Required")}
              onError={(msg) =>
                dispatch(
                  setAnnouncementContent({
                    field: "category",
                    actionType: "createAnnouncement",
                    error: msg,
                  }),
                )
              }
              ref={categoryRef}
              value={moduleState?.content?.category?.value?.id}
            />
          </div>
          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Label</T></span>
            {isLabelLoading ? (
              <div className="d-flex flex-row align-items-center gap-3">
                {[...Array(3)].map((_, index) => (
                  <RectangleSkeleton
                    key={index}
                    className={"flex-fill"}
                    height="12dvh"
                  />
                ))}
              </div>
            ) : (
              <div className="d-flex flex-row align-items-center gap-3">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className={`card border-none border p-2 d-flex flex-column flex-fill pointer-cursor
                     ${
                       moduleState?.content?.label?.value?.id ==
                       labels?.data?.find((l) => l.name === "info").id
                         ? "shadow-fern-100-lg border-fern-300"
                         : "border-none border shadow-sm"
                     }
                    `}
                  style={{ height: "12dvh", borderRadius: "0.85rem" }}
                  onClick={() => {
                    dispatch(
                      setAnnouncementContent({
                        actionType: "createAnnouncement",
                        value: labels?.data?.find((l) => l.name === "info"),
                        field: "label",
                      }),
                    );
                  }}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <div className="d-flex flex-row align-items-center gap-2">
                      <Info size={16} />
                      <span className="fw-medium"><T>Info</T> </span>
                    </div>
                    <AnimatePresence>
                      {moduleState?.content?.label?.value?.id ==
                        labels?.data?.find((l) => l.name === "info").id && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                        >
                          <CircleCheck size={16} className="green-color" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <p className="mt-auto p-0 m-0 text-iron-400">
                    <T>General Information</T>
                  </p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className={`card border-none border p-2 d-flex flex-column flex-fill pointer-cursor
                     ${
                       moduleState?.content?.label?.value?.id ==
                       labels?.data?.find((l) => l.name === "important").id
                         ? "shadow-fern-100-lg border-fern-300"
                         : "border-none border shadow-sm"
                     }
                    `}
                  style={{ height: "12dvh", borderRadius: "0.85rem" }}
                  onClick={() => {
                    dispatch(
                      setAnnouncementContent({
                        value: labels?.data?.find(
                          (l) => l.name === "important",
                        ),
                        field: "label",
                        actionType: "createAnnouncement",
                      }),
                    );
                  }}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <div className="d-flex flex-row align-items-center gap-2">
                      <TriangleAlert size={16} />
                      <span className="fw-medium"><T>Important</T></span>
                    </div>
                    <AnimatePresence>
                      {moduleState?.content?.label?.value?.id ==
                        labels?.data?.find((l) => l.name === "important")
                          .id && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                        >
                          <CircleCheck size={16} className="green-color" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="mt-auto p-0 m-0 text-iron-400">
                    <T>Needs Attention</T>
                  </p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className={`card border-none border p-2 d-flex flex-column flex-fill pointer-cursor
                     ${
                       moduleState?.content?.label?.value?.id ==
                       labels?.data?.find((l) => l.name === "urgent").id
                         ? "shadow-fern-100-lg border-fern-300"
                         : "border-none border shadow-sm"
                     }
                    `}
                  style={{ height: "12dvh", borderRadius: "0.85rem" }}
                  onClick={() => {
                    dispatch(
                      setAnnouncementContent({
                        value: labels?.data?.find((l) => l.name === "urgent"),
                        field: "label",
                        actionType: "createAnnouncement",
                      }),
                    );
                  }}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <div className="d-flex flex-row align-items-center gap-2">
                      <ShieldAlert size={16} />
                      <span className="fw-medium"><T>Urgent</T></span>
                    </div>
                    <AnimatePresence>
                      {moduleState?.content?.label?.value?.id ==
                        labels?.data?.find((l) => l.name === "urgent").id && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                        >
                          <CircleCheck size={16} className="green-color" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="mt-auto p-0 m-0 text-iron-400">
                    <T>Requires Prompt Action</T>
                  </p>
                </motion.div>
              </div>
            )}
          </div>
          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Tags</T></span>
            <MultiSelectDropdown
              data={tags?.data || []}
              displayKey={["name"]}
              valueKey={["id"]}
              direction="up"
              isLoading={isTagLoading}
              placeholder={tr("Select Tags")}
              errorMessage={tr("Announcement Tags Required")}
              onSelect={(selectedIds) => {
                if (selectedIds.length > 5) {
                  setClientError(tr("Max Amount Reached"), tr("You can only select from 1 - 5 tags maximum"));
                  return;
                }
                dispatch(
                  setAnnouncementContent({
                    field: "tags",
                    actionType: "createAnnouncement",
                    value: tags?.data.filter((t) =>
                      selectedIds.some((id) => id.id == t.id),
                    ),
                  }),
                );
              }}
              onError={(error) =>
                dispatch(
                  setAnnouncementContent({
                    field: "tags",
                    actionType: "createAnnouncement",
                    error: error,
                  }),
                )
              }
              error={moduleState.content.tags.error}
              ref={tagRef}
              value={moduleState.content.tags.value}
            />
          </div>
          <div className="d-flex flex-column gap-1">
            <label htmlFor="title" className="font-size-sm fw-medium">
              <T>Title</T>
            </label>
            <TextInput
              onChange={(value) =>
                dispatch(
                  setAnnouncementContent({
                    field: "title",
                    value: value,
                    actionType: "createAnnouncement",
                  }),
                )
              }
              onValidationChange={(value) =>
                dispatch(
                  setAnnouncementContent({
                    field: "title",
                    isValid: value,
                    actionType: "createAnnouncement",
                  }),
                )
              }
              validationSchema={titleSchema({
                min: 3,
                max: 200,
                required: true,
                messages: {
                  required: tr("Announcement Title Required"),
                  min: tr("Announcement Title Must Be Atleast 3 Characters Long"),
                  max: tr("Announcement Title Must Not Exceed 200 Characters"),
                },
              })}
              value={moduleState.content.title.value}
              placeholder={"e.g Upcoming School Science Fair"}
              ref={titleRef}
            />
          </div>
          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Content</T></span>
            <TextAreaInput
              onChange={(value) =>
                dispatch(
                  setAnnouncementContent({
                    field: "content",
                    value: value,
                    actionType: "createAnnouncement",
                  }),
                )
              }
              onValidationChange={(value) =>
                dispatch(
                  setAnnouncementContent({
                    field: "content",
                    isValid: value,
                    actionType: "createAnnouncement",
                  }),
                )
              }
              value={moduleState.content.content.value}
              placeholder={tr("Enter Announcement Content")}
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                required: true,
                messages: {
                  required: tr("Announcement Description Required"),
                  min: tr("Announcement Description Must Be Atleast 10 Characters Long"),
                  max: tr("Announcement Description Must Be Not Exceed 1000 Characters"),
                },
              })}
              ref={contentRef}
            />
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            {moduleState.isDirty ? (
              <ModalButton
                action={{
                  modalContent: AnnouncementDiscardWarning,
                }}
                size={MODAL_SIZE.MD}
                rowData={{ handleCloseDrawer: handleClose }}
                closeOnOutsideClick={false}
                closeOnEscape={false}
              >
                <Button variant="ghost">
                  <T>Cancel</T>
                </Button>
              </ModalButton>
            ) : (
              <Button variant="ghost" onClick={() => handleClose()}>
                <T>Cancel</T>
              </Button>
            )}
            <Button onClick={() => handleNext()}>
              <T>Next</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default AnnouncementContent;
