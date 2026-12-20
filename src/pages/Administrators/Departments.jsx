import { MODAL_SIZE } from "@/constants/ui";
import { ArrowUpFromLine, CircleCheck, CircleOff, FilePen, ReceiptText, Trash, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Buttons/Button";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import ActionButtonDropdown, {
  DropDownMenuItem,
  ModalButton,
} from "../../components/DataTableComponents/ActionComponent";
import { Drawer } from "../../components/drawer/Drawer";
import DrawerTrigger from "../../components/drawer/DrawerTrigger";
import CustomModal from "../../components/Modals/Modal";
import JobPopOver from "../../components/Popover/JobPopover";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import Table from "../../components/Tables/Tables";
import BulkActionsToast from "../../components/Toast/BulkActionsToast";
import CustomTooltip from "../../components/Tooltips/Tooltip";
import CreateDepartment from "../../DrawerContent/Department/CreateDepartment";
import DepartmentDetails from "../../DrawerContent/Department/DepartmentDetails";
import UpdateDepartment from "../../DrawerContent/Department/UpdateDepartment";
import { useGetDepartments } from "../../hooks/department/useGetDepartments";
import { DepartmentIcon } from "../../icons/Icons";
import ActivateDepartment from "../../ModalContent/Department/ActivateDepartment";
import BulkActivateDepartment from "../../ModalContent/Department/BulkActivateDepartment";
import BulkDeactivateDepartment from "../../ModalContent/Department/BulkDeactivateDepartment";
import BulkDeleteDepartment from "../../ModalContent/Department/BulkDeleteDepartment";
import DeactivateDepartment from "../../ModalContent/Department/DeactivateDepartment";
import DeleteDepartment from "../../ModalContent/Department/DeleteDepartment";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setStandardGroupValue,
} from "../../Slices/administrator/departmentSlice";
import { DEPARTMENT_COLUMNS } from "../../utils/department/departmentColumns";
import { departmentColDefs } from "../../utils/table/colDefs/department/departmentColDefs";
import { departmentImportColDefs } from "../../utils/table/colDefs/department/departmentImportColDefs";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function Departments() {
  const tableRef = useRef();
  const tableWrapperRef = useRef(null);
  const filters = useTableFilters("administrators/departments", tableRef);
  const { data: departments, isLoading, error } = useGetDepartments();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [rowCount, setRowCount] = useState(0);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const handleResetSelections = () => {
    if (tableRef.current) {
      tableRef.current.deselectAll();
      setRowCount(0);
      setSelectedDepartments([]);
    }
  };
  const handleRowDataFromChild = useCallback((Data) => {
    setSelectedDepartments(Data);
  }, []);
  const handleRowCountFromChild = useCallback((count) => {
    setRowCount(count);
  }, []);
  const memoizedColDefs = useMemo(() => {
    return departmentColDefs({
      ActionComponent,
    });
  }, []);

  const memoizedRowData = useMemo(() => {
    return departments?.data ?? [];
  }, [departments]);
  return (
    <>
      <main className="main-container gap-2">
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
                <DepartmentIcon />
              </div>
              <span className="fw-semibold font-size-sm">
                <T>Manage Department</T>
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <JobPopOver category={"Department"} />
              <ModalButton
                action={{ modalContent: ImportWizzard }}
                closeOnOutsideClick={false}
                size={MODAL_SIZE.XL}
                rowData={{
                  moduleState: "department",
                  setImportStatus: setImportStatus,
                  setImportReset: setImportReset,
                  setImportSelectedFile: setImportSelectedFile,
                  moduleColumns: DEPARTMENT_COLUMNS,
                  setColumnMapping: setColumnMapping,
                  setStandardGroupValue: setStandardGroupValue,
                  moduleInstanceMap: [],
                  module: { name: "Department" },
                  importModuleColDefs: departmentImportColDefs,
                }}
              >
                <Button variant="secondary" iconRight={ArrowUpFromLine}>
                  <T>Import</T>
                </Button>
              </ModalButton>
              <DrawerTrigger
                title={tr("Create Department")}
                placement="right"
                drawerChildren={CreateDepartment}
                size="lg"
              >
                <Button className="text-capitalize">
                  <span><T>Create Department</T></span>
                </Button>
              </DrawerTrigger>
            </div>
          </div>
          {isLoading ? (
            <div className="flex-grow-1 w-100">
              <RectangleSkeleton width="100%" height="100%" speed={0.5} />
            </div>
          ) : error ? (
            <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 w-100 py-5 text-center my-auto">
              <img
                src="/sss-maskot/404.png"
                alt="Error loading departments"
                style={{
                  height: "140px",
                  width: "140px",
                  objectFit: "contain",
                }}
                className="mb-3"
              />
              <h5 className="fw-semibold font-size-md mb-1">
                {translateServer(error?.response?.data?.errors?.title) ??
                  "Unable to Load Departments"}
              </h5>
              <p className="text-muted font-size-sm mb-3 max-w-400">
                {translateServer(error?.response?.data?.errors?.description) ??
                  "Something went wrong while fetching the department data. Please try again or create a new department."}
              </p>
              <div className="d-flex align-items-center gap-2">
                <DrawerTrigger
                  title={tr("Create Department")}
                  placement="right"
                  drawerChildren={CreateDepartment}
                  size="lg"
                >
                  <Button className="text-capitalize">
                    <span><T>Create Department</T></span>
                  </Button>
                </DrawerTrigger>
              </div>
            </div>
          ) : (
            <>
              <TableToolbar
                filters={filters}
                tableRef={tableRef}
                searchPlaceholder="Search name, description, status"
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
                {rowCount > 0 && (
                  <BulkActionsToast
                    key="bulk-actions-toast"
                    anchorRef={tableWrapperRef}
                    rowCount={rowCount}
                    label={`${
                      rowCount > 1
                        ? "Departments Selected"
                        : "Department Selected"
                    }`}
                    resetAll={handleResetSelections}
                    dropDownItems={
                      <DropdownItems
                        selectedDepartments={selectedDepartments}
                        resetAll={handleResetSelections}
                      />
                    }
                    actionButton={
                      <ActionButtons
                        selectedDepartments={selectedDepartments}
                        resetAll={handleResetSelections}
                      />
                    }
                  />
                )}
              </TableFilterLayout>
            </>
          )}
        </div>
      </main>
    </>
  );
}
export default Departments;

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
    size: "md",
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
      size =  "md",
    } = options;

    setDrawerConfig({
      component: Component,
      title,
      placement,
      closeOnOutsideClick,
      showHeader,
      size
    });
    setShowDrawer(true);
  };

  const menuItemClassName = "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor";
  return (
    <>
      <ActionButtonDropdown
        style={
          "tableActionButton primary-background text-white font-size-sm px-2"
        }
      >
        <DropDownMenuItem
          className={menuItemClassName}
          onClick={() =>
            handleShowDrawer(UpdateDepartment, {
              title: "Update Department",
              closeOnOutsideClick: true,
              showHeader: true,
              size: "md",
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
              <span><T>Update</T></span>
              <FilePen size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        <DropDownMenuItem
          className={menuItemClassName}
          onClick={() =>
            handleShowDrawer(DepartmentDetails, {
              title: "Department Details",
              closeOnOutsideClick: true,
              showHeader: true,
              size: "md",
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
              <span><T>Details</T></span>
              <ReceiptText size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        {rowData?.status === "active" ? (
          <DropDownMenuItem
            className={menuItemClassName}
            onClick={() =>
              handleShowModal(DeactivateDepartment, {
                size: MODAL_SIZE.MD,
                closeOnOutsideClick: true,
                closeOnEscape: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
                <span><T>Deactivate</T></span>
                <CircleOff size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        ) : (
          <DropDownMenuItem
            className={menuItemClassName}
            onClick={() =>
              handleShowModal(ActivateDepartment, {
                size: MODAL_SIZE.MD,
                closeOnOutsideClick: true,
                closeOnEscape: true,
              })
            }
          >
            <div>
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
                <span><T>Activate</T></span>
                <CircleCheck size={16} strokeWidth={1.5} />
              </div>
            </div>
          </DropDownMenuItem>
        )}
        <HorizontalLine />
        <DropDownMenuItem
          className={menuItemClassName}
          onClick={() =>
            handleShowModal(DeleteDepartment, {
              size: MODAL_SIZE.MD,
              closeOnOutsideClick: true,
              closeOnEscape: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
              <span><T>Delete</T></span>
              <Trash2 size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
      </ActionButtonDropdown>

      <Drawer
        isOpen={showDrawer}
        onClose={handleCloseDrawer}
        placement={drawerConfig.placement}
        title={drawerConfig.title}
        closeOnOutsideClick={drawerConfig.closeOnOutsideClick}
        showHeader={drawerConfig.showHeader}
        size={drawerConfig.size}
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

function ActionButtons({ selectedDepartments, resetAll }) {
  return (
    <>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0 text-iron-700"}
        action={{ modalContent: BulkDeleteDepartment }}
        bulkData={selectedDepartments}
        resetAll={resetAll}
      >
        <CustomTooltip tooltipText={"Delete All"}>
          <span className="pointer-cursor">
            <Trash size={20} strokeWidth={1.5} />
          </span>
        </CustomTooltip>
      </ModalButton>
    </>
  );
}
function DropdownItems({ selectedDepartments, resetAll, onModalStateChange }) {
  const [showModal, setShowModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const modalRef = useRef(null);

  const [modalConfig, setModalConfig] = useState({
    component: null,
    size: MODAL_SIZE.MD,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    modalData: {},
  });

  const [drawerConfig, setDrawerConfig] = useState({
    component: null,
    placement: "right",
    title: "",
    closeOnOutsideClick: true,
    showHeader: true,
    drawerData: {},
    size: "md",
  });

  useEffect(() => {
    if (typeof onModalStateChange === "function") {
      onModalStateChange(showModal, modalRef);
    }
  }, [showModal, onModalStateChange]);

  const handleCloseModal = () => {
    setShowModal(false);
    setModalConfig((prev) => ({ ...prev, component: null }));
  };

  const handleShowModal = (Component, options = {}) => {
    const {
      size = MODAL_SIZE.MD,
      closeOnOutsideClick = true,
      closeOnEscape = true,
      modalData = {},
    } = options;

    setModalConfig({
      component: Component,
      size,
      closeOnOutsideClick,
      closeOnEscape,
      modalData,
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
      drawerData = {},
      size = "md",
    } = options;

    setDrawerConfig({
      component: Component,
      title,
      placement,
      closeOnOutsideClick,
      showHeader,
      drawerData,
      size,
    });
    setShowDrawer(true);
  };
  return (
    <>
      <DropDownMenuItem
        className="remove-button-styles w-100 border-none transparent-bg p-0 rounded-2 pointer-cursor"
        onClick={() =>
          handleShowModal(BulkDeleteDepartment, {
            size: MODAL_SIZE.MD,
            closeOnOutsideClick: true,
            closeOnEscape: true,
          })
        }
      >
        <div className="py-2 px-1 rounded-1 d-flex flex-row justify-content-between hover-text-primary-400 text-iron-700">
          <span className="font-size-sm"><T>Delete All</T></span>
          <Trash size={16} strokeWidth={1.5} />
        </div>
      </DropDownMenuItem>
      <HorizontalLine />
      <DropDownMenuItem
        className="remove-button-styles w-100 border-none transparent-bg p-0 rounded-2 pointer-cursor"
        onClick={() =>
          handleShowModal(BulkDeactivateDepartment, {
            size: MODAL_SIZE.MD,
            closeOnOutsideClick: true,
            closeOnEscape: true,
          })
        }
      >
        <div className="py-2 px-1 rounded-1 d-flex flex-row justify-content-between hover-text-primary-400 text-iron-700">
          <span className="font-size-sm"><T>Deactivate All</T></span>
          <CircleOff size={16} strokeWidth={1.5} />
        </div>
      </DropDownMenuItem>
      <HorizontalLine />
      <DropDownMenuItem
        className="remove-button-styles w-100 border-none transparent-bg p-0 rounded-2 pointer-cursor"
        onClick={() =>
          handleShowModal(BulkActivateDepartment, {
            size: MODAL_SIZE.MD,
            closeOnOutsideClick: true,
            closeOnEscape: true,
          })
        }
      >
        <div className="py-2 px-1 rounded-1 d-flex flex-row justify-content-between hover-text-primary-400 text-iron-700">
          <span className="font-size-sm"><T>Activate All</T></span>
          <CircleCheck size={16} strokeWidth={1.5} />
        </div>
      </DropDownMenuItem>
      <Drawer
        isOpen={showDrawer}
        onClose={handleCloseDrawer}
        placement={drawerConfig.placement}
        title={drawerConfig.title}
        closeOnOutsideClick={drawerConfig.closeOnOutsideClick}
        showHeader={drawerConfig.showHeader}
        size={drawerConfig.size}
      >
        {drawerConfig.component && (
          <drawerConfig.component
            handleClose={handleCloseDrawer}
            drawerData={{
              selectedDepartments: selectedDepartments,
              ...drawerConfig.drawerData,
            }}
          />
        )}
      </Drawer>

      <CustomModal
        ref={modalRef}
        show={showModal}
        handleClose={handleCloseModal}
        size={modalConfig.size}
        closeOnOutsideClick={modalConfig.closeOnOutsideClick}
        closeOnEscape={modalConfig.closeOnEscape}
        centered
      >
        {modalConfig.component && (
          <modalConfig.component
            rowData={{
              selectedDepartments: selectedDepartments,
              ...modalConfig.modalData,
            }}
            handleClose={handleCloseModal}
          />
        )}
      </CustomModal>
    </>
  );
}
