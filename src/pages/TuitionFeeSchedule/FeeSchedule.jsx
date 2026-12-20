import { MODAL_SIZE } from "@/constants/ui";
import {
  CalendarCog,
  CalendarDays,
  FilePen,
  Trash2
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import ActionButtonDropdown, { DropDownMenuItem } from "../../components/DataTableComponents/ActionComponent";
import { Drawer } from "../../components/drawer/Drawer";
import { NotFoundError } from "../../components/errors/Error";
import CustomModal from "../../components/Modals/Modal";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import Table from "../../components/Tables/Tables";
import CreateFeeSchedule from "../../DrawerContent/FeeSchedule/CreateFeeSchedule";
import UpdateFeeSchedule from "../../DrawerContent/FeeSchedule/UpdateFeeSchedule";
import { useGetFeeSchedule } from "../../hooks/feeSchedule/useGetFeeSchedule";
import DeleteFeeScheduleSlot from "../../ModalContent/FeeSchedule/DeleteFeeSchedule";
import FeeScheduleSlots from "../../ModalContent/FeeSchedule/FeeScheduleSlots";
import { tuitionFeeScheduleColDefs } from "../../utils/table/colDefs/tuitionfee/tuitionFeeScheduleColDefs";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function FeeSchedule() {
  const { data: feeSchedule, isLoading, error } = useGetFeeSchedule();
  const tableRef = useRef();
  const filters = useTableFilters(
    "tuition-fee-schedule/fee-schedule",
    tableRef,
  );
  const tableWrapperRef = useRef(null);
  const handleResetFilters = () => tableRef.current?.deselectAll?.();
  const memoizedColDefs = useMemo(() => {
    return tuitionFeeScheduleColDefs({
      ActionComponent,
    });
  }, []);

  const memoizedRowData = useMemo(() => {
    return feeSchedule?.data ?? [];
  }, [feeSchedule]);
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
                  searchPlaceholder={tr("Search Schedule")}
                  onReset={handleResetFilters}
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
                  />
                </TableFilterLayout>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
export default FeeSchedule;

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
      size = "md"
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
  return (
    <>
      <ActionButtonDropdown
        buttonContent={tr("Edit Actions")}
        style={
          "tableActionButton primary-background text-white font-size-sm px-2"
        }
      >
        {rowData?.config_status ? (
          <MenuItem
            label={tr("Edit Schedule")}
            icon={<FilePen size={16} strokeWidth={1.5} />}
            onClick={() =>
              handleShowDrawer(UpdateFeeSchedule, { title: tr("Edit Payment Schedule") })
            }
          />
        ) : (
          <MenuItem
            label={tr("Configure Schedule")}
            icon={<CalendarCog size={16} strokeWidth={1.5} />}
            onClick={() =>
              handleShowDrawer(CreateFeeSchedule, { title: tr("Configure Payment Schedule"), size:"lg" })
            }
          />
        )}
        <HorizontalLine />
        <MenuItem
          label={tr("View Schedule")}
          icon={<CalendarDays size={16} strokeWidth={1.5} />}
          onClick={() => handleShowModal(FeeScheduleSlots, { size: MODAL_SIZE.MD })}
        />
        <HorizontalLine />
        <MenuItem
          label={tr("Delete Schedule")}
          danger
          icon={<Trash2 size={16} strokeWidth={1.5} />}
          onClick={() => handleShowModal(DeleteFeeScheduleSlot, { size: MODAL_SIZE.MD })}
        />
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

function MenuItem({ label, icon, onClick, danger = false }) {
  return (
    <DropDownMenuItem
      className={`remove-button-styles w-100 dropdown-item-table ${danger ? "dropdown-item-danger" : ""} p-0 rounded-2 pointer-cursor`}
      onClick={onClick}
    >
      <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
        <span>{label}</span>
        {icon}
      </div>
    </DropDownMenuItem>
  );
}
