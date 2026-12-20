import { useSelector, useDispatch } from "react-redux";
import { resetCreateAnnouncement } from "../../Slices/announcement/announcementSlice";
import { useCreateAnnouncement } from "../../hooks/announcement/useCreateAnnouncement";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T from "../../i18n/T";
function AnnouncementDiscardWarning({ handleClose, rowData }) {
  const { handleCloseDrawer } = rowData;
  const { mutate: createAnnouncement, isPending } = useCreateAnnouncement(
    handleClose,
    handleCloseDrawer,
  );
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const dispatch = useDispatch();
  const moduleState = useSelector(
    (state) => state.announcement.createAnnouncement,
  );

  const handleDiscard = () => {
    handleCloseDrawer();
    dispatch(resetCreateAnnouncement());
  };

  const handleSaveToDraft = () => {
    const payload = {
      title: moduleState?.content?.title?.value || null,
      content: moduleState?.content?.content?.value || null,
      status: "draft",
      published_at: moduleState?.publication?.schedule?.value || null,
      category_id: moduleState?.content?.category?.value?.id || null,
      label_id: moduleState?.content?.label?.value?.id || null,
      tag_ids: moduleState?.content?.tags?.value?.map((t) => ({ tag_id: t.id })) || [],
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
    createAnnouncement(payload, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold">
                <T>Dont Loose Progress</T>
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} disabled={isPending} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
        />
        <div className="px-1 d-flex flex-column gap-2 font-size-sm pt-3">
          <span className="fw-semibold"><T>Are you Absolutely sure ?</T></span>
          <p>
            <T>This action cannot be undone. This will Permanently delete This
            account and remove this account data from our servers</T>
          </p>
        </div>
        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button
              variant="secondary"
              className="w-50"
              onClick={() => {
                handleDiscard();
              }}
              disabled={isPending}
            >
              <T>Discard</T>
            </Button>
            <Button
              className="w-50"
              onClick={() => {
                handleSaveToDraft();
              }}
              loading={isPending}
            >
              <T>Yes, Save to draft</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default AnnouncementDiscardWarning;
