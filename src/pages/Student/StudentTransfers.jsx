import { ArrowLeftRight, ReceiptText, Undo2, UserRoundX, Check } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Buttons/Button";
import ActionButtonDropdown, { DropDownMenuItem } from "../../components/DataTableComponents/ActionComponent";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import { Drawer } from "../../components/drawer/Drawer";
import EmptyState from "../../components/errors/EmptyState";
import QueryErrorState from "../../components/errors/QueryErrorState";
import CustomModal from "../../components/Modals/Modal";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { branchLabel } from "../../components/Student/TransferParts";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import Table from "../../components/Tables/Tables";
import RequestTransfer from "../../DrawerContent/StudentTransfer/RequestTransfer";
import TransferRequestDetails from "../../DrawerContent/StudentTransfer/TransferRequestDetails";
import { useGetTransferRequests } from "../../hooks/studentTransfer/useGetTransferRequests";
import CancelTransferRequest from "../../ModalContent/StudentTransfer/CancelTransferRequest";
import RejectTransferRequest from "../../ModalContent/StudentTransfer/RejectTransferRequest";
import { studentTransferColDefs } from "../../utils/table/colDefs/studentTransfer/studentTransferColDefs";
import { DRAWER_SIZE, MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";

const DIRECTIONS = [
  { key: "incoming", get label() { return tr("Incoming"); } },
  { key: "outgoing", get label() { return tr("Outgoing"); } },
];

const STATUSES = [
  { key: "pending", get label() { return tr("Pending"); } },
  { key: "approved", get label() { return tr("Approved"); } },
  { key: "rejected", get label() { return tr("Rejected"); } },
  { key: "cancelled", get label() { return tr("Cancelled"); } },
  { key: "all", get label() { return tr("All"); } },
];

const EMPTY = {
  incoming: {
    get title() { return tr("No transfer requests received"); },
    get description() { return tr("When another school or branch asks to transfer a student to you, the request appears here for you to review."); },
  },
  outgoing: {
    get title() { return tr("No transfer requests sent"); },
    get description() { return tr("Ask another school or branch to take one of your students in. They review the student's record and decide."); },
  },
};

/** Segmented tabs with counts, as on the office holders page. */
function Tabs({ items, value, onChange, counts, label }) {
  return (
    <div className="d-flex flex-row align-items-center gap-1 bg-white border rounded-3 p-1" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={value === item.key}
          onClick={() => onChange(item.key)}
          className={`border-none rounded-2 font-size-xs px-2 py-1 d-flex flex-row gap-1 ${value === item.key ? "bg-primary-50 text-primary-600 fw-semibold" : "bg-transparent text-iron-500"}`}
        >
          <span>{item.label}</span>
          {counts && <span className={value === item.key ? "text-primary-500" : "text-iron-400"}>{counts[item.key] ?? 0}</span>}
        </button>
      ))}
    </div>
  );
}

const flatten = (request, direction) => ({
  ...request,
  student_name: request.student?.name,
  matricule: request.student?.matricule,
  school: branchLabel(direction === "incoming" ? request.from_school_branch : request.to_school_branch),
  placement: [request.from_placement?.specialty, request.from_placement?.level].filter(Boolean).join(" · "),
  direction,
});

/**
 * Transfer requests between school branches. Incoming: other branches ask
 * to send a student here, and this branch approves or rejects. Outgoing:
 * requests this branch sent, which it can cancel while they are pending.
 */
function StudentTransfers() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [direction, setDirection] = useState("incoming");
  const [status, setStatus] = useState("pending");
  const [showRequest, setShowRequest] = useState(false);
  const tableRef = useRef();
  const filters = useTableFilters(`student/student-transfers-${direction}`, tableRef);
  const incoming = useGetTransferRequests("incoming");
  const outgoing = useGetTransferRequests("outgoing");
  const current = direction === "incoming" ? incoming : outgoing;

  const all = useMemo(() => (current.data?.data ?? []).map((request) => flatten(request, direction)), [current.data, direction]);
  const rows = useMemo(() => (status === "all" ? all : all.filter((request) => request.status === status)), [all, status]);
  const statusCounts = useMemo(
    () => all.reduce((counts, request) => ({ ...counts, [request.status]: (counts[request.status] ?? 0) + 1 }), { all: all.length }),
    [all],
  );
  const pendingCount = (query) => (query.data?.data ?? []).filter((request) => request.status === "pending").length;
  const directionCounts = { incoming: pendingCount(incoming), outgoing: pendingCount(outgoing) };
  const colDefs = useMemo(() => studentTransferColDefs({ ActionComponent, direction }), [direction]);

  return (
    <main className="main-container gap-2">
      <div className="d-flex flex-column gap-2 h-100">
        <div className="page-head page-head--bar">
          <div className="d-flex align-items-center gap-2">
            <div
              className={`${darkMode ? "dark-mode-active" : "light-mode-active"} d-flex justify-content-center align-items-center`}
              style={{ width: "2rem", height: "2rem", borderRadius: "0.5rem" }}
            >
              <ArrowLeftRight size={16} strokeWidth={1.75} />
            </div>
            <span className="fw-semibold font-size-sm"><T>Student Transfers</T></span>
          </div>
          <Button icon={ArrowLeftRight} onClick={() => setShowRequest(true)}>
            <T>Request transfer</T>
          </Button>
        </div>

        <div className="d-flex flex-row flex-wrap align-items-center justify-content-between gap-2">
          <Tabs items={DIRECTIONS} value={direction} onChange={setDirection} counts={directionCounts} label={tr("Direction")} />
          <Tabs items={STATUSES} value={status} onChange={setStatus} counts={statusCounts} label={tr("Status")} />
        </div>

        {current.isLoading ? (
          <RectangleSkeleton width="100%" height="100%" speed={0.5} />
        ) : current.error ? (
          <QueryErrorState error={current.error} fallbackTitle={tr("Couldn't load the transfer requests")} onRetry={current.refetch} />
        ) : all.length === 0 ? (
          <EmptyState
            title={EMPTY[direction].title}
            description={EMPTY[direction].description}
            height="60dvh"
            actions={
              direction === "outgoing" ? (
                <Button icon={ArrowLeftRight} onClick={() => setShowRequest(true)}><T>Request transfer</T></Button>
              ) : null
            }
          />
        ) : (
          <>
            <TableToolbar filters={filters} tableRef={tableRef} searchPlaceholder={tr("Search student or school")} />
            <TableFilterLayout filters={filters}>
              <Table {...filters.gridProps} colDefs={colDefs} rowData={rows} ref={tableRef} selectable={false} />
            </TableFilterLayout>
          </>
        )}
      </div>

      <Drawer isOpen={showRequest} onClose={() => setShowRequest(false)} title={tr("Request transfer")} size={DRAWER_SIZE.LG}>
        {showRequest && <RequestTransfer handleClose={() => setShowRequest(false)} />}
      </Drawer>
    </main>
  );
}

export default StudentTransfers;

/** Row menu: review, and the decision the branch's side of the request allows. */
function ActionComponent({ data: request }) {
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(null);
  const pending = request.status === "pending";
  const incoming = request.direction === "incoming";
  const ModalComponent = modal;

  return (
    <>
      <ActionButtonDropdown buttonContent={tr("Edit Actions")} style="tableActionButton primary-background text-white font-size-sm px-2">
        <DropDownMenuItem className="remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor" onClick={() => setDrawer(true)}>
          <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
            <span>{pending && incoming ? <T>Review & decide</T> : <T>Request details</T>}</span>
            {pending && incoming ? <Check size={16} strokeWidth={1.5} /> : <ReceiptText size={16} strokeWidth={1.5} />}
          </div>
        </DropDownMenuItem>
        {pending && incoming && (
          <>
            <HorizontalLine />
            <DropDownMenuItem
              className="remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
              onClick={() => setModal(() => RejectTransferRequest)}
            >
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
                <span><T>Reject</T></span>
                <UserRoundX size={16} strokeWidth={1.5} />
              </div>
            </DropDownMenuItem>
          </>
        )}
        {pending && !incoming && (
          <>
            <HorizontalLine />
            <DropDownMenuItem
              className="remove-button-styles w-100 dropdown-item-table dropdown-item-danger p-0 rounded-2 pointer-cursor"
              onClick={() => setModal(() => CancelTransferRequest)}
            >
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between">
                <span><T>Cancel request</T></span>
                <Undo2 size={16} strokeWidth={1.5} />
              </div>
            </DropDownMenuItem>
          </>
        )}
      </ActionButtonDropdown>

      <Drawer isOpen={drawer} onClose={() => setDrawer(false)} title={tr("Transfer request")} size={DRAWER_SIZE.LG}>
        {drawer && <TransferRequestDetails drawerData={request} handleClose={() => setDrawer(false)} />}
      </Drawer>

      <CustomModal show={Boolean(modal)} handleClose={() => setModal(null)} size={MODAL_SIZE.MD} centered>
        {ModalComponent && <ModalComponent rowData={request} handleClose={() => setModal(null)} />}
      </CustomModal>
    </>
  );
}
