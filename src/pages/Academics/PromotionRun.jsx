import { MODAL_SIZE } from "@/constants/ui";
import {
  Ban,
  MessageSquareCode,
  Play,
  ReceiptText,
  RotateCcw
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PromotionDetails from "../../DrawerContent/PromotionRun/PromotionDetails";
import PromotionRunLog from "../../DrawerContent/PromotionRun/PromotionRunLog";
import TriggerPromotionRun from "../../DrawerContent/PromotionRun/TriggerPromotionRun";
import BulkCancelPromotionRuns from "../../ModalContent/PromotionRun/BulkCancelPromotionRuns";
import BulkRetryPromotionRuns from "../../ModalContent/PromotionRun/BulkRetryPromotionRuns";
import BulkTriggerPromotionRuns from "../../ModalContent/PromotionRun/BulkTriggerPromotionRuns";
import CancelPromotionRun from "../../ModalContent/PromotionRun/CancelPromotionRun";
import RetryPromotionRun from "../../ModalContent/PromotionRun/RetryPromotionRun";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import ActionButtonDropdown, {
  DropDownMenuItem,
  ModalButton,
} from "../../components/DataTableComponents/ActionComponent";
import CustomModal from "../../components/Modals/Modal";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import Table from "../../components/Tables/Tables";
import BulkActionsToast from "../../components/Toast/BulkActionsToast";
import CustomTooltip from "../../components/Tooltips/Tooltip";
import { Drawer } from "../../components/drawer/Drawer";
import { NotFoundError } from "../../components/errors/Error";
import { useGetPromotionRuns } from "../../hooks/promotionRun/useGetPromotionRuns";
import promotionRunColDefs from "../../utils/table/colDefs/promotion/promotionRunColDefs";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function PromotionRun() {
  const { data: promotionRuns, isLoading, error } = useGetPromotionRuns();
  const tableRef = useRef(null);
  const filters = useTableFilters("academics/promotion-run", tableRef);
  const tableWrapperRef = useRef(null);
  const [rowCount, setRowCount] = useState(0);
  const [selectedRuns, setSelectedRuns] = useState([]);

  const handleResetSelections = () => {
    if (tableRef.current) {
      tableRef.current.deselectAll();
      setRowCount(0);
      setSelectedRuns([]);
    }
  };
  const handleRowDataFromChild = useCallback((data) => setSelectedRuns(data), []);
  const handleRowCountFromChild = useCallback((count) => setRowCount(count), []);

  const memoizedColDefs = useMemo(() => {
    return promotionRunColDefs({
      ActionComponent,
    });
  }, []);
  const memoizedRowData = useMemo(() => {
    return promotionRuns?.data ?? [];
  }, [promotionRuns]);
  return (
    <>
      <main className="main-container gap-2 h-100">
        <div className="h-100">
          {isLoading ? (
            <RectangleSkeleton width="100%" height="100%" />
          ) : error ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title)}
              description={translateServer(error?.response?.data?.errors?.description)}
            ></NotFoundError>
          ) : (
            <>
              <div className="d-flex flex-column gap-2 h-100">
                <TableToolbar
                  filters={filters}
                  tableRef={tableRef}
                  searchPlaceholder="Search Promotion Run"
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
                      label={rowCount > 1 ? tr("Runs Selected") : tr("Run Selected")}
                      resetAll={handleResetSelections}
                      dropDownItems={
                        <DropdownItems
                          selectedRuns={selectedRuns}
                          resetAll={handleResetSelections}
                        />
                      }
                      actionButton={
                        <ActionButtons
                          selectedRuns={selectedRuns}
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
export default PromotionRun;

export function ActionComponent(props) {
  const rowData = props.data;
  // Offer only the actions the server allows for this run's status.
  const allows = (action) => rowData?.available_actions?.[action]?.allowed ?? true;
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
    size: "md",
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
      size = "md",
    } = options;

    setDrawerConfig({
      component: Component,
      title,
      placement,
      closeOnOutsideClick,
      showHeader,
      size,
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
            handleShowDrawer(PromotionDetails, {
              title: "Promotion Run Details",
              closeOnOutsideClick: true,
              showHeader: true,
              size: "md",
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Run Details</T></span>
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
            handleShowDrawer(PromotionRunLog, {
              title: "Promotion Run Log",
              closeOnOutsideClick: true,
              showHeader: true,
              size: "md",
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Run Log</T></span>
              <MessageSquareCode size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        <HorizontalLine />
        {allows("trigger") && (
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowDrawer(TriggerPromotionRun, {
              title: "Trigger Promotion Run",
              closeOnOutsideClick: true,
              showHeader: true,
              size: "md",
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Trigger Run</T></span>
              <Play size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        )}
        <HorizontalLine />
        {allows("retry") && (
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowModal(RetryPromotionRun, {
              size: MODAL_SIZE.MD,
              closeOnOutsideClick: true,
              closeOnEscape: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Retry Run</T></span>
              <RotateCcw size={16} strokeWidth={1.5} />
            </div>
          </div>
        </DropDownMenuItem>
        )}
        <HorizontalLine />
        {allows("cancel") && (
        <DropDownMenuItem
          className={
            "remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
          }
          onClick={() =>
            handleShowModal(CancelPromotionRun, {
              size: MODAL_SIZE.MD,
              closeOnOutsideClick: true,
              closeOnEscape: true,
            })
          }
        >
          <div>
            <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm  justify-content-between">
              <span><T>Cancel Run</T></span>
              <Ban size={16} strokeWidth={1.5} />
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

const BULK_ACTIONS = [
  { label: "Trigger All", icon: Play, component: BulkTriggerPromotionRuns },
  { label: "Retry All", icon: RotateCcw, component: BulkRetryPromotionRuns },
  { label: "Cancel All", icon: Ban, component: BulkCancelPromotionRuns },
];

function ActionButtons({ selectedRuns, resetAll }) {
  return (
    <ModalButton
      classname={"border-none transparent-bg w-100 p-0 text-iron-700"}
      action={{ modalContent: BulkTriggerPromotionRuns }}
      bulkData={selectedRuns}
      resetAll={resetAll}
    >
      <CustomTooltip tooltipText={"Trigger All"}>
        <span className="pointer-cursor">
          <Play size={20} strokeWidth={1.4} />
        </span>
      </CustomTooltip>
    </ModalButton>
  );
}

function DropdownItems({ selectedRuns, resetAll, onModalStateChange }) {
  const [showModal, setShowModal] = useState(false);
  const [modalComponent, setModalComponent] = useState(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (typeof onModalStateChange === "function") {
      onModalStateChange(showModal, modalRef);
    }
  }, [showModal, onModalStateChange]);

  const handleCloseModal = () => {
    setShowModal(false);
    setModalComponent(null);
  };

  const handleShowModal = (Component) => {
    setModalComponent(() => Component);
    setShowModal(true);
  };

  const ModalComponent = modalComponent;

  return (
    <>
      {BULK_ACTIONS.map((item, index) => {
        const ItemIcon = item.icon;
        return (
          <div key={item.label}>
            {index > 0 && <HorizontalLine />}
            <DropDownMenuItem
              className="remove-button-styles w-100 border-none transparent-bg p-0 rounded-2 pointer-cursor"
              onClick={() => handleShowModal(item.component)}
            >
              <div className="py-2 px-1 rounded-1 d-flex flex-row justify-content-between hover-text-primary-400 text-iron-700">
                <span className="font-size-sm">{item.label}</span>
                <ItemIcon size={16} strokeWidth={1.5} />
              </div>
            </DropDownMenuItem>
          </div>
        );
      })}
      <CustomModal
        ref={modalRef}
        show={showModal}
        handleClose={handleCloseModal}
        size={MODAL_SIZE.MD}
        closeOnOutsideClick
        closeOnEscape
        centered
      >
        {ModalComponent && (
          <ModalComponent
            rowData={{ selectedRuns }}
            resetAll={resetAll}
            handleClose={handleCloseModal}
          />
        )}
      </CustomModal>
    </>
  );
}
