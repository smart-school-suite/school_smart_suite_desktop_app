import {
  TextAreaInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown, {
  MultiSelectDropdown,
} from "../../components/Dropdowns/Dropdowns";
import {
  nameSchema,
  textareaSchema,
} from "../../utils/validation";
import { useGetAnnouncementCategories } from "../../hooks/announcement/useGetAnnouncementCategories";
import { useGetAnnouncementLabels } from "../../hooks/announcement/useGetAnnouncementLabels";
import { useGetAnnouncementTags } from "../../hooks/announcement/useGetAnnouncementTags";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef } from "react";
import { ShieldAlert, Info, TriangleAlert, CircleCheck } from "lucide-react";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { motion, AnimatePresence } from "framer-motion";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import { allFieldsValid } from "../../utils/functions";
import { useState, Fragment } from "react";
import {
  resetUpdateContent,
  setUpdateContentInitial,
  setAnnouncementContent,
} from "../../Slices/announcement/announcementSlice";
import AnnouncementDiscardWarning from "../../ModalContent/Announcement/AnnouncementDiscardWarning";
import { useGetAnnouncementDetails } from "../../hooks/announcement/useGetAnnouncementDetails";
import UpdateContentDiscardWarning from "../../ModalContent/Announcement/UpdateContentDiscardWarning";
import { NotFoundError } from "../../components/errors/Error";
import { useUpdateAnnouncementContent } from "../../hooks/announcement/useUpdateAnnouncementContent";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function UpdateAnnouncementContent({ drawerData, handleClose }) {
  const { id: announcementId } = drawerData;
  const dispatch = useDispatch();
  const titleRef = useRef();
  const contentRef = useRef();
  const tagRef = useRef();
  const categoryRef = useRef();
  const [errors, setErrors] = useState(null);
  const { mutate: updateContent, isPending } = useUpdateAnnouncementContent(
    handleClose,
    announcementId,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Announcement Content"));
  const moduleState = useSelector(
    (state) => state.announcement.updateContent.draft,
  );
  const isDirty = useSelector(
    (state) => state.announcement.updateContent.isDirty,
  );
  const { data: category, isLoading: isCategoryLoading } =
    useGetAnnouncementCategories();
  const { data: tags, isLoading: isTagLoading } = useGetAnnouncementTags();
  const { data: labels, isLoading: isLabelLoading } =
    useGetAnnouncementLabels();
  const {
    data: announcement,
    isLoading: isAnnouncementLoading,
    error: announcementError,
  } = useGetAnnouncementDetails(announcementId);
  useEffect(() => {
    if (
      !isAnnouncementLoading &&
      announcement?.data &&
      !isTagLoading &&
      !isLabelLoading &&
      !isCategoryLoading
    ) {
      dispatch(
        setUpdateContentInitial({
          announcement: announcement?.data,
        }),
      );
    }
  }, [isAnnouncementLoading, announcement, announcementId, dispatch]);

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
  const handleUpdateContent = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setErrors({
        title: tr("Invalid Fields"),
        message:
          tr("Some Fields are invalid please ensure that all fields are valid before proceeding to the next step"),
      });
      return;
    }
    if (!moduleState?.label?.value?.id) {
      setErrors({
        title: tr("Announcement Label Required"),
        message:
          tr("Announcement Label Required, You must select atleast one label before proceeding to the next step"),
      });
      return;
    }
    const payload = {
      title: moduleState?.title?.value,
      content: moduleState?.content?.value,
      status: moduleState?.publication?.type,
      published_at: moduleState?.publication?.schedule?.value,
      category_id: moduleState?.category?.value?.id,
      label_id: moduleState?.label?.value?.id,
      tag_ids: moduleState?.tags?.value?.map((t) => ({ tag_id: t.id })),
    };

    clearFormError();
    updateContent({ announcementId: announcementId, updateData: payload }, { onError: handleServerError });
  };

  return (
    <>
      {isAnnouncementLoading ? (
        <div className="drawer-content px-2 pt-2">
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <div className="d-flex flex-column gap-2 px-2">
            {[...Array(8)].map((_, index) => (
              <Fragment key={index}>
                <div className="d-flex flex-column gap-2">
                  <RectangleSkeleton height="1dvh" width="25%" />
                  <RectangleSkeleton height="6dvh" width="100%" />
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      ) : announcementError ? (
        <div className="drawer-content px-2 pt-2">
          <NotFoundError
            title={translateServer(announcementError?.response?.data?.errors?.title)}
            description={translateServer(announcementError?.response?.data?.errors?.description)}
          />
        </div>
      ) : (
        <>
          <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
            <span className="fw-medium"><T>Update Announcement Content</T></span>
            {isDirty ? (
              <ModalButton
                action={{
                  modalContent: UpdateContentDiscardWarning,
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
                  dispatch(resetUpdateContent());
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
                        actionType: "updateContent",
                        value:
                          category?.data?.find((g) => g.id === value.id) || {},
                      }),
                    );
                  }}
                  placeholder={tr("Select Announcement Category")}
                  error={moduleState?.category?.error}
                  isLoading={isCategoryLoading}
                  errorMessage={tr("Announcement Category Required")}
                  onError={(msg) =>
                    dispatch(
                      setAnnouncementContent({
                        field: "category",
                        actionType: "updateContent",
                        error: msg,
                      }),
                    )
                  }
                  ref={categoryRef}
                  value={moduleState?.category?.value?.id}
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
                       moduleState?.label?.value?.id ==
                       labels?.data?.find((l) => l.name === "info").id
                         ? "shadow-fern-100-lg border-fern-300"
                         : "border-none border shadow-sm"
                     }
                    `}
                      style={{ height: "12dvh", borderRadius: "0.85rem" }}
                      onClick={() => {
                        dispatch(
                          setAnnouncementContent({
                            actionType: "updateContent",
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
                          {moduleState?.label?.value?.id ==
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
                       moduleState?.label?.value?.id ==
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
                            actionType: "updateContent",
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
                          {moduleState?.label?.value?.id ==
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
                       moduleState?.label?.value?.id ==
                       labels?.data?.find((l) => l.name === "urgent").id
                         ? "shadow-fern-100-lg border-fern-300"
                         : "border-none border shadow-sm"
                     }
                    `}
                      style={{ height: "12dvh", borderRadius: "0.85rem" }}
                      onClick={() => {
                        dispatch(
                          setAnnouncementContent({
                            value: labels?.data?.find(
                              (l) => l.name === "urgent",
                            ),
                            field: "label",
                            actionType: "updateContent",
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
                          {moduleState?.label?.value?.id ==
                            labels?.data?.find((l) => l.name === "urgent")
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
                        actionType: "updateContent",
                        value: tags?.data?.filter((t) =>
                          selectedIds.some((id) => id.id == t.id),
                        ),
                      }),
                    );
                  }}
                  onError={(error) =>
                    dispatch(
                      setAnnouncementContent({
                        field: "tags",
                        actionType: "updateContent",
                        error: error,
                      }),
                    )
                  }
                  error={moduleState?.tags?.error}
                  ref={tagRef}
                  value={moduleState?.tags?.value}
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
                        actionType: "updateContent",
                      }),
                    )
                  }
                  onValidationChange={(value) =>
                    dispatch(
                      setAnnouncementContent({
                        field: "title",
                        isValid: value,
                        actionType: "updateContent",
                      }),
                    )
                  }
                  validationSchema={nameSchema({
                    min: 3,
                    max: 200,
                    required: true,
                    messages: {
                      required: tr("Announcement Title Required"),
                      min: tr("Announcement Title Must Be Atleast 3 Characters Long"),
                      max: tr("Announcement Title Must Not Exceed 200 Characters"),
                    },
                  })}
                  value={moduleState?.title?.value}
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
                        actionType: "updateContent",
                      }),
                    )
                  }
                  onValidationChange={(value) =>
                    dispatch(
                      setAnnouncementContent({
                        field: "content",
                        isValid: value,
                        actionType: "updateContent",
                      }),
                    )
                  }
                  value={moduleState?.content?.value}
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
              <HorizontalDashedLine
                dashed={false}
                color="#ccc"
                thickness={0.5}
              />
              <div className="d-flex flex-row align-items-center justify-content-between p-2">
                {isDirty ? (
                  <ModalButton
                    action={{
                      modalContent: AnnouncementDiscardWarning,
                    }}
                    size={MODAL_SIZE.MD}
                    rowData={{ handleCloseDrawer: handleClose }}
                    closeOnOutsideClick={false}
                    closeOnEscape={false}
                  >
                    <Button variant="ghost"><T>Cancel</T></Button>
                  </ModalButton>
                ) : (
                  <Button variant="ghost" onClick={() => handleClose()}>
                    <T>Cancel</T>
                  </Button>
                )}
                {isDirty && (
                  <Button onClick={() => handleUpdateContent()} loading={isPending}><T>Update Content</T></Button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
export default UpdateAnnouncementContent;
