import { Icon } from "@iconify/react";
import { AnimatePresence } from "framer-motion";
import { FileChartColumn, FilePen, FilePlus, Trash2 } from "lucide-react";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import { useCallback, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import ActionButtonDropdown, {
  DropDownMenuItem,
  ModalButton,
} from "../../components/DataTableComponents/ActionComponent";
import { Drawer } from "../../components/drawer/Drawer";
import { NotFoundError } from "../../components/errors/Error";
import CustomModal from "../../components/Modals/Modal";
import JobPopOver from "../../components/Popover/JobPopover";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import Table from "../../components/Tables/Tables";
import BulkActionsToast from "../../components/Toast/BulkActionsToast";
import ToastWarning from "../../components/Toast/ToastWarning";
import CustomTooltip from "../../components/Tooltips/Tooltip";
import CaScoreDetails from "../../DrawerContent/Evaluation/CaScoreDetails";
import ExamScoreDetails from "../../DrawerContent/Evaluation/ExamScoreDetails";
import { useGetExamCandidates } from "../../hooks/examCandidate/useGetExamCandidates";
import { DeleteIcon, ActivateIcon, SuspendIcon } from "../../icons/ActionIcons";
import { ExamCandidateIcon } from "../../icons/Icons";
import AddCaScore from "../../ModalContent/ExamCandidate/AddCaScore";
import AddExamScores from "../../ModalContent/ExamCandidate/AddExamScores";
import DeleteExamCandidate from "../../ModalContent/ExamCandidate/DeleteCandidate";
import DeleteCaScores from "../../ModalContent/ExamCandidate/DeleteCaScores";
import DeleteExamScores from "../../ModalContent/ExamCandidate/DeleteExamScores";
import UpdateCaScores from "../../ModalContent/ExamCandidate/UpdateCaScores";
import UpdateExamScores from "../../ModalContent/ExamCandidate/UpdateExamScores";
import { examCandidateColDefs } from "../../utils/table/colDefs/exam/examCandidateColDefs";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import { MODAL_SIZE } from "@/constants/ui";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function ExamCandidates() {
  const { data: examCandidates, isLoading, error } = useGetExamCandidates();
  const dispatch = useDispatch();
  const tableWrapperRef = useRef(null);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const tableRef = useRef();
  const filters = useTableFilters("exam/exam-candidate", tableRef);
  const [rowCount, setRowCount] = useState(0);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const handleResetSelections = () => {
    if (tableRef.current) {
      tableRef.current.deselectAll();
      setRowCount(0);
      setSelectedCandidates([]);
    }
  };
  const handleRowDataFromChild = useCallback((Data) => {
    setSelectedCandidates(Data);
  }, []);
  const handleRowCountFromChild = useCallback((count) => {
    setRowCount(count);
  }, []);

  const memoizedColDefs = useMemo(() => {
    return examCandidateColDefs({
      ActionComponent,
    });
  }, []);

  const memoizedRowData = useMemo(() => {
    return examCandidates?.data ?? [];
  }, [examCandidates]);
  return (
    <>
      <main className="main-container gap-2">
        {isLoading ? (
          <RectangleSkeleton width="100%" height="100%" speed={1} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          ></NotFoundError>
        ) : memoizedRowData.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 w-100 py-5 text-center my-auto">
            <img
              src="/sss-maskot/404.png"
              alt="No exam candidates found"
              style={{
                height: "140px",
                width: "140px",
                objectFit: "contain",
              }}
              className="mb-3"
            />
            <h5 className="fw-semibold font-size-md mb-1">
              <T>No Exam Candidates Available</T>
            </h5>
            <p className="text-muted font-size-sm mb-3 max-w-400">
              <T>No candidate records were found for the selected exam session.</T>
            </p>
          </div>
        ) : (
          <>
            <div className="d-flex flex-column gap-3 h-100">
              <div className="page-head page-head--bar">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className={`${
                      darkMode ? "dark-mode-active" : "light-mode-active"
                    } d-flex justify-content-center align-items-center`}
                    style={{
                      width: "2rem",
                      height: "2rem",
                      borderRadius: "0.5rem",
                    }}
                  >
                    <ExamCandidateIcon />
                  </div>
                  <span className="fw-semibold font-size-sm">
                    <T>Manage Exam Candidates</T>
                  </span>
                </div>
                <div className="d-flex flex-row align-items-center gap-2">
                  <JobPopOver />
                </div>
              </div>
              <TableToolbar
                filters={filters}
                tableRef={tableRef}
                searchPlaceholder="Search Candidate"
                onReset={handleResetSelections}
              />
              <TableFilterLayout
                filters={filters}
                tableWrapperRef={tableWrapperRef}
              >
                <Table
                  {...filters.gridProps}
                  colDefs={memoizedColDefs}
                  rowData={memoizedRowData}
                  ref={tableRef}
                  handleRowCountFromChild={handleRowCountFromChild}
                  handleRowDataFromChild={handleRowDataFromChild}
                />
                <AnimatePresence>
                  {rowCount > 0 && (
                    <BulkActionsToast
                      key="bulk-actions-toast"
                      anchorRef={tableWrapperRef}
                      rowCount={rowCount}
                      label={
                        rowCount > 0
                          ? "Candidate Selected"
                          : "Candidates Selected"
                      }
                      resetAll={handleResetSelections}
                      dropDownItems={
                        <DropdownItems
                          selectedCandidates={selectedCandidates}
                          resetAll={handleResetSelections}
                        />
                      }
                      actionButton={
                        <ActionButtons
                          selectedCandidates={selectedCandidates}
                          resetAll={handleResetSelections}
                        />
                      }
                    />
                  )}
                </AnimatePresence>
              </TableFilterLayout>
            </div>
          </>
        )}
      </main>
    </>
  );
}
export default ExamCandidates;

export function ActionComponent(props) {
  const rowData = props.data;
  const [showModal, setShowModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    component: null,
    size: MODAL_SIZE.MD,
    closeOnOutsideClick: true,
    closeOnEscape: true,
  });
  const [drawerConfig, setDrawerConfig] = useState({
    component: null,
    placement: "right",
    title: "",
    closeOnOutsideClick: true,
    showHeader: true,
  });

  // Modal handlers
  const handleCloseModal = () => {
    setShowModal(false);
    setModalConfig((prev) => ({ ...prev, component: null }));
  };

  const handleShowModal = (Component, options = {}) => {
    const {
      size = MODAL_SIZE.MD,
      closeOnOutsideClick = true,
      closeOnEscape = true,
    } = options;

    setModalConfig({
      component: Component,
      size,
      closeOnOutsideClick,
      closeOnEscape,
    });
    setShowModal(true);
  };

  const handleCloseDrawer = () => {
    setShowDrawer(false);
    setDrawerConfig((prev) => ({ ...prev, component: null }));
  };

  const handleShowDrawer = (Component, options = {}) => {
    const {
      title = "",
      placement = "right",
      closeOnOutsideClick = true,
      showHeader = true,
    } = options;

    setDrawerConfig({
      component: Component,
      title,
      placement,
      closeOnOutsideClick,
      showHeader,
    });
    setShowDrawer(true);
  };
  return (
    <>
      <ActionButtonDropdown
        buttonContent={"Edit Actions"}
        style={
          "tableActionButton primary-background text-white font-size-sm px-2"
        }
      >
        {rowData.exam_type === "ca" ? (
          <>
            {rowData.is_student_evaluated ? (
              <DropDownMenuItem
                className={
                  "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
                }
                onClick={() => {
                  if (!rowData.is_student_evaluated) {
                    toast.custom(
                      <ToastWarning
                        title={"Opps Something Not Right"}
                        description={
                          "Looks like this student has not been accessed you will need to create student scores before updating"
                        }
                      />,
                    );
                    return;
                  }
                  handleShowModal(UpdateCaScores, {
                    size: MODAL_SIZE.XL,
                    closeOnOutsideClick: false,
                    closeOnEscape: false,
                  });
                }}
              >
                <div>
                  <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                    <span><T>Update CA Scores</T></span>
                    <FilePen size={16} strokeWidth={1.5} />
                  </div>
                </div>
              </DropDownMenuItem>
            ) : (
              <DropDownMenuItem
                className={
                  "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
                }
                onClick={() => {
                  if (rowData.is_student_evaluated) {
                    toast.custom(
                      <ToastWarning
                        title={"Opps Something Not Right"}
                        description={
                          "Looks like this student has been accessed for further changes you can update the student scores"
                        }
                      />,
                    );
                    return;
                  }
                  handleShowModal(AddCaScore, {
                    size: MODAL_SIZE.XL,
                    closeOnOutsideClick: false,
                    closeOnEscape: false,
                  });
                }}
              >
                <div>
                  <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                    <span><T>Add CA Scores</T></span>
                    <FilePlus size={16} strokeWidth={1.5} />
                  </div>
                </div>
              </DropDownMenuItem>
            )}
          </>
        ) : (
          <>
            {rowData?.is_student_evaluated ? (
              <DropDownMenuItem
                className={
                  "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
                }
                onClick={() => {
                  if (!rowData.is_student_evaluated) {
                    toast.custom(
                      <ToastWarning
                        title={"Opps Something Not Right"}
                        description={
                          "Looks like this student has not been accessed add student exam marks before updating"
                        }
                      />,
                    );
                    return;
                  }
                  handleShowModal(UpdateExamScores, {
                    size: MODAL_SIZE.XL,
                    closeOnOutsideClick: false,
                    closeOnEscape: false,
                  });
                }}
              >
                <div>
                  <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                    <span><T>Update Exam Scores</T></span>
                    <FilePen size={16} strokeWidth={1.5} />
                  </div>
                </div>
              </DropDownMenuItem>
            ) : (
              <DropDownMenuItem
                className={
                  "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
                }
                onClick={() => {
                  if (rowData.is_student_evaluated) {
                    toast.custom(
                      <ToastWarning
                        title={"Opps Something Not Right"}
                        description={
                          "Looks like this student has been accessed for further changes you can update the student scores"
                        }
                      />,
                    );
                    return;
                  }
                  handleShowModal(AddExamScores, {
                    size: MODAL_SIZE.XL,
                    closeOnOutsideClick: false,
                    closeOnEscape: false,
                  });
                }}
              >
                <div>
                  <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                    <span><T>Add Exam Scores</T></span>
                    <FilePlus size={16} strokeWidth={1.5} />
                  </div>
                </div>
              </DropDownMenuItem>
            )}
          </>
        )}
        <HorizontalLine />
        {rowData.exam_type === "ca" ? (
          <DropDownMenuItem
            className={
              "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
            }
            onClick={() =>
              handleShowDrawer(CaScoreDetails, {
                title: "Ca Exam Candidate Result",
                closeOnOutsideClick: true,
                showHeader: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                <span><T>Ca Result</T></span>
                <FileChartColumn size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        ) : (
          <DropDownMenuItem
            className={
              "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
            }
            onClick={() =>
              handleShowDrawer(ExamScoreDetails, {
                title: "Exam Candidate Result",
                closeOnOutsideClick: true,
                showHeader: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                <span><T>Exam Result</T></span>
                <FileChartColumn size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        )}
        <HorizontalLine />
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
          }
          onClick={() => handleShowModal(DeleteExamCandidate, "md")}
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Delete Candidate</T></span>
              <Trash2 size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        {rowData.exam_type === "ca" ? (
          <DropDownMenuItem
            className={
              "remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
            }
            onClick={() =>
              handleShowModal(DeleteCaScores, {
                size: MODAL_SIZE.MD,
                closeOnOutsideClick: true,
                closeOnEscape: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                <span><T>Delete Ca Scores</T></span>
                <Trash2 size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        ) : (
          <DropDownMenuItem
            className={
              "remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
            }
            onClick={() =>
              handleShowModal(DeleteExamScores, {
                size: MODAL_SIZE.MD,
                closeOnOutsideClick: true,
                closeOnEscape: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
                <span><T>Delete Exam Score</T></span>
                <Trash2 size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        )}
      </ActionButtonDropdown>
      <Drawer
        isOpen={showDrawer}
        onClose={handleCloseDrawer}
        placement={drawerConfig.placement}
        title={drawerConfig.title}
        closeOnOutsideClick={drawerConfig.closeOnOutsideClick}
        showHeader={drawerConfig.showHeader}
      >
        {drawerConfig.component && (
          <drawerConfig.component
            handleClose={handleCloseDrawer}
            drawerData={rowData}
          />
        )}
      </Drawer>

      <CustomModal
        show={showModal}
        handleClose={handleCloseModal}
        size={modalConfig.size}
        closeOnOutsideClick={modalConfig.closeOnOutsideClick}
        closeOnEscape={modalConfig.closeOnEscape}
        centered
      >
        {modalConfig.component && (
          <modalConfig.component
            rowData={rowData}
            handleClose={handleCloseModal}
          />
        )}
      </CustomModal>
    </>
  );
}
function ActionButtons({ selectedCandidates, resetAll }) {
  return (
    <>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0 dark-mode-text"}
        //action={{ modalContent: BulkDeleteTeacher }}
        bulkData={selectedCandidates}
        resetAll={resetAll}
      >
        <CustomTooltip tooltipText={"Delete All"}>
          <span className="pointer-cursor">
            <Icon icon="iconamoon:trash-thin" width="24" height="24" />
          </span>
        </CustomTooltip>
      </ModalButton>
    </>
  );
}
function DropdownItems({ selectedCandidates, resetAll }) {
  return (
    <>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0"}
        //action={{ modalContent: BulkDeleteCourse }}
        bulkData={selectedCandidates}
        resetAll={resetAll}
      >
        <div className="py-2 px-1  rounded-1 d-flex flex-row justify-content-between dropdown-content-item dark-mode-text">
          <span className="font-size-sm"><T>Delete All</T></span>
          <DeleteIcon />
        </div>
      </ModalButton>
      <HorizontalLine />
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0"}
        //action={{ modalContent:BulkDeactivateCourse }}
        bulkData={selectedCandidates}
        resetAll={resetAll}
      >
        <div className="py-2 px-1  rounded-1 d-flex flex-row justify-content-between dropdown-content-item dark-mode-text">
          <span className="font-size-sm"><T>Deactivate All</T></span>
          <SuspendIcon />
        </div>
      </ModalButton>
      <HorizontalLine />
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0"}
        // action={{ modalContent: BulkActivateCourse }}
        bulkData={selectedCandidates}
        resetAll={resetAll}
      >
        <div className="py-2 px-1  rounded-1 d-flex flex-row justify-content-between dropdown-content-item dark-mode-text">
          <span className="font-size-sm"><T>Activate All</T></span>
          <ActivateIcon />
        </div>
      </ModalButton>
    </>
  );
}
