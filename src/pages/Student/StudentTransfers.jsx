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
import { branchLabel, TRANSFER_STATUS } from "../../components/Student/TransferParts";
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

const statusLabel = (status) => TRANSFER_STATUS[status]?.label ?? status;

// One row per request, received or sent, with text fields the search and filters can use.
const flatten = (request, direction) => ({
  ...request,
  direction,
  direction_label: direction === "incoming" ? tr("Incoming") : tr("Outgoing"),
  status_label: statusLabel(request.status),
  student_name: request.student?.name,
  matricule: request.student?.matricule,
  from_school: branchLabel(request.from_school_branch),
  to_school: branchLabel(request.to_school_branch),
  placement: [request.from_placement?.specialty, request.from_placement?.level].filter(Boolean).join(" · "),
});

// Pending first (they need a decision), then newest.
const byUrgency = (a, b) =>
  Number(b.status === "pending") - Number(a.status === "pending") ||
  String(b.requested_at ?? "").localeCompare(String(a.requested_at ?? ""));

/**
 * Transfer requests between school branches, received and sent, in one
 * table with the usual search, filters, export and column settings. A
 * received request is approved or rejected here; a sent one can be
 * cancelled while it is pending.
 */
function StudentTransfers() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [showRequest, setShowRequest] = useState(false);
  const tableRef = useRef(null);
  const tableWrapperRef = useRef(null);
  const filters = useTableFilters("student/student-transfers", tableRef);
  const incoming = useGetTransferRequests("incoming");
  const outgoing = useGetTransferRequests("outgoing");
  const isLoading = incoming.isLoading || outgoing.isLoading;
  const error = incoming.error || outgoing.error;

  const rows = useMemo(
    () =>
      [
        ...(incoming.data?.data ?? []).map((request) => flatten(request, "incoming")),
        ...(outgoing.data?.data ?? []).map((request) => flatten(request, "outgoing")),
      ].sort(byUrgency),
    [incoming.data, outgoing.data],
  );
  const colDefs = useMemo(() => studentTransferColDefs({ ActionComponent }), []);
  const openRequest = () => setShowRequest(true);

  return (
    <main className="main-container gap-2 h-100">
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
        <Button className="text-capitalize" onClick={openRequest}>
          <T>Request transfer</T>
        </Button>
      </div>

      {isLoading ? (
        <div className="flex-grow-1 w-100 h-100">
          <RectangleSkeleton width="100%" height="100%" speed={0.5} />
        </div>
      ) : error ? (
        <QueryErrorState
          error={error}
          fallbackTitle={tr("Couldn't load the transfer requests")}
          onRetry={() => { incoming.refetch(); outgoing.refetch(); }}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={tr("No transfer requests yet")}
          description={tr("Requests you send to another school or branch, and requests they send you, appear here.")}
          height="60dvh"
          actions={<Button onClick={openRequest}><T>Request transfer</T></Button>}
        />
      ) : (
        <div className="d-flex flex-column gap-2 h-100" style={{ minHeight: 0 }}>
          <TableToolbar
            filters={filters}
            tableRef={tableRef}
            searchPlaceholder={tr("Search student, matricule, school or reason")}
          />
          <TableFilterLayout filters={filters} tableWrapperRef={tableWrapperRef}>
            <Table {...filters.gridProps} colDefs={colDefs} rowData={rows} ref={tableRef} selectable={false} />
          </TableFilterLayout>
        </div>
      )}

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
