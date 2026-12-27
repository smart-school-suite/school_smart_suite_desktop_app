import { CircleCheck, CircleSlash, FilePen, ReceiptText, Trash2 } from "lucide-react";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import { useCallback, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import ActionButtonDropdown, {
  DropDownMenuItem,
  ModalButton,
} from "../../components/DataTableComponents/ActionComponent";
import { Drawer } from "../../components/drawer/Drawer";
import CreateFirstState from "../../components/errors/CreateFirstState";
import QueryErrorState from "../../components/errors/QueryErrorState";
import AdditionalFeeCategoryDetails from "../../DrawerContent/AdditionalFeeCategory/AdditionalFeeCategoryDetails";
import CreateAdditionalFeeCategory from "../../DrawerContent/AdditionalFeeCategory/CreateAdditionalFeeCategory";
import { isEmptyListError } from "../../utils/query/emptyList";
import CustomModal from "../../components/Modals/Modal";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import Table from "../../components/Tables/Tables";
import BulkActionsToast from "../../components/Toast/BulkActionsToast";
import CustomTooltip from "../../components/Tooltips/Tooltip";
import UpdateAdditionalFeeCategory from "../../DrawerContent/AdditionalFeeCategory/UpdateAdditionalFeeCategory";
import { useGetAdditionalFeeCategory } from "../../hooks/additionalFee/useGetAdditionalFeeCategories";
import DeleteCategory from "../../ModalContent/AdditionalFees/DeleteCategory";
import {
  ActivateCategory,
  BulkActivateCategories,
  BulkDeactivateCategories,
  DeactivateCategory,
} from "../../ModalContent/AdditionalFees/CategoryStatus";
import { additionalFeeCategoryColDefs } from "../../utils/table/colDefs/additionalFee/additionalFeeCategoryColDefs";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import { ActivateIcon, SuspendIcon } from "../../icons/ActionIcons";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function AdditionalFeeCategory() {
  const { data: categories, isLoading, error, refetch, isFetching } = useGetAdditionalFeeCategory();
  const dispatch = useDispatch();
  const tableRef = useRef(null);
  const filters = useTableFilters(
    "additional-fee/additional-fee-category",
    tableRef,
  );
  const tableWrapperRef = useRef(null);
  const [rowCount, setRowCount] = useState(0);
  const [selectedCategories, setSelectedCategory] = useState([]);

  const handleResetSelections = () => {
    if (tableRef.current) {
      tableRef.current.deselectAll();
      setRowCount(0);
      setSelectedCategory([]);
    }
  };
  const memoizedColDefs = useMemo(() => {
    return additionalFeeCategoryColDefs({
      ActionComponent,
    });
  }, []);
  const memoizedRowData = useMemo(() => {
    return categories?.data ?? [];
  }, [categories]);
  const handleRowDataFromChild = useCallback((Data) => {
    setSelectedCategory(Data);
  }, []);
  const handleRowCountFromChild = useCallback((count) => {
    setRowCount(count);
  }, []);
  return (
    <>
      <main className="main-container gap-2 h-100">
        <div className="h-100">
          {isLoading ? (
            <RectangleSkeleton width="100%" height="100%" />
          ) : error && !isEmptyListError(error) ? (
            <QueryErrorState
              error={error}
              fallbackTitle="Couldn't load the additional fee categories"
              onRetry={refetch}
              isRetrying={isFetching}
              mascotHeight="6rem"
            />
          ) : memoizedRowData.length === 0 ? (
            // The API answers "no categories yet" with a 404; that is this state too.
            <CreateFirstState
              title={tr("No additional fee categories yet")}
              description={tr("Categories name the extra fees you bill students, such as Uniform or Lab fees. Create one before billing an additional fee.")}
              createLabel="Create category"
              drawerTitle="Create Additional Fee Category"
              createDrawer={CreateAdditionalFeeCategory}
            />
          ) : (
            <>
              <div className="d-flex flex-column gap-2 h-100">
                <TableToolbar
                  filters={filters}
                  tableRef={tableRef}
                  searchPlaceholder="Search Category"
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
                      label={rowCount === 1 ? tr("Category Selected") : tr("Categories Selected")}
                      resetAll={handleResetSelections}
                      dropDownItems={
                        <DropdownItems
                          selectedCategories={selectedCategories}
                          resetAll={handleResetSelections}
                        />
                      }
                      actionButton={
                        <ActionButtons
                          selectedCategories={selectedCategories}
                          resetAll={handleResetSelections}
                        />
                      }
                    />
                  )}
                </TableFilterLayout>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
export default AdditionalFeeCategory;

export function ActionComponent(props) {
  const rowData = props.data;
  const isInactive = rowData?.status === "inactive";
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
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowDrawer(AdditionalFeeCategoryDetails, {
              title: "Additional Fee Category Details",
              closeOnOutsideClick: true,
              showHeader: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Category Details</T></span>
              <ReceiptText size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowDrawer(UpdateAdditionalFeeCategory, {
              title: "Update Additional Fee Category",
              closeOnOutsideClick: true,
              showHeader: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Update Category</T></span>
              <FilePen size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowModal(isInactive ? ActivateCategory : DeactivateCategory, {
              size: MODAL_SIZE.MD,
              closeOnOutsideClick: true,
              closeOnEscape: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span>{isInactive ? tr("Activate Category") : tr("Deactivate Category")}</span>
              {isInactive ? (
                <CircleCheck size={16} strokeWidth={1.5} />
              ) : (
                <CircleSlash size={16} strokeWidth={1.5} />
              )}
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowModal(DeleteCategory, {
              size: MODAL_SIZE.MD,
              closeOnOutsideClick: true,
              closeOnEscape: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Delete Category</T></span>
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

function ActionButtons({ selectedCategories, resetAll }) {
  return (
    <>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0 dark-mode-text"}
        action={{ modalContent: BulkActivateCategories }}
        bulkData={selectedCategories}
        resetAll={resetAll}
        size={MODAL_SIZE.MD}
      >
        <CustomTooltip tooltipText={"Activate All"}>
          <span className="pointer-cursor hover-text-primary-400">
            <CircleCheck size={20} strokeWidth={1.5} />
          </span>
        </CustomTooltip>
      </ModalButton>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0 dark-mode-text"}
        action={{ modalContent: BulkDeactivateCategories }}
        bulkData={selectedCategories}
        resetAll={resetAll}
        size={MODAL_SIZE.MD}
      >
        <CustomTooltip tooltipText={"Deactivate All"}>
          <span className="pointer-cursor hover-text-red-400">
            <CircleSlash size={20} strokeWidth={1.5} />
          </span>
        </CustomTooltip>
      </ModalButton>
    </>
  );
}
function DropdownItems({ selectedCategories, resetAll }) {
  return (
    <>
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0"}
        action={{ modalContent: BulkDeactivateCategories }}
        bulkData={selectedCategories}
        resetAll={resetAll}
        size={MODAL_SIZE.MD}
      >
        <div className="py-2 px-1  rounded-1 d-flex flex-row justify-content-between dropdown-content-item dark-mode-text">
          <span className="font-size-sm"><T>Deactivate All</T></span>
          <SuspendIcon />
        </div>
      </ModalButton>
      <HorizontalLine />
      <ModalButton
        classname={"border-none transparent-bg w-100 p-0"}
        action={{ modalContent: BulkActivateCategories }}
        bulkData={selectedCategories}
        resetAll={resetAll}
        size={MODAL_SIZE.MD}
      >
        <div className="py-2 px-1  rounded-1 d-flex flex-row justify-content-between dropdown-content-item dark-mode-text">
          <span className="font-size-sm"><T>Activate All</T></span>
          <ActivateIcon />
        </div>
      </ModalButton>
    </>
  );
}
