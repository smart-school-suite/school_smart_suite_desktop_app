import { CalendarDays, Download, ListOrdered, Users } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import { useMemo, useRef, useState } from "react";
import ActionButtonDropdown, { DropDownMenuItem } from "../../components/DataTableComponents/ActionComponent";
import { Drawer } from "../../components/drawer/Drawer";
import HorizontalLine from "../../components/DashedLine/HorizontalLine";
import EmptyState from "../../components/errors/EmptyState";
import QueryErrorState from "../../components/errors/QueryErrorState";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { TableFilterLayout } from "../../components/TableFilters/TableFilterPanel";
import TableToolbar from "../../components/TableFilters/TableToolbar";
import { useTableFilters } from "../../components/TableFilters/useTableFilters";
import Table from "../../components/Tables/Tables";
import CandidateHallLists from "../../DrawerContent/ExamCandidateOrder/CandidateHallLists";
import ConfigureCandidateOrder from "../../DrawerContent/ExamCandidateOrder/ConfigureCandidateOrder";
import DownloadCandidateLists from "../../DrawerContent/ExamCandidateOrder/DownloadCandidateLists";
import PaperSeating from "../../DrawerContent/ExamCandidateOrder/PaperSeating";
import { methodLabel } from "../../DrawerContent/ExamCandidateOrder/candidateOrder";
import { CANDIDATE_ORDER_SOURCES, CandidateOrderSourceProvider, useCandidateOrderExams, useCandidateOrderSource } from "../../hooks/examCandidateOrder";
import T, { tr } from "../../i18n/T";
import { examCandidateOrderColDefs } from "../../utils/table/colDefs/exam/examCandidateOrderColDefs";

/**
 * The scheduler gives each hall of a paper a number of candidates, not names.
 * Here each exam with an active timetable gets its candidate order, which
 * decides who sits in which hall.
 */
function ExamCandidateOrder() {
  return <CandidateOrderPage source={CANDIDATE_ORDER_SOURCES.exam} />;
}

/** The candidate order page for exams or resit exams; `source` says which. */
export function CandidateOrderPage({ source }) {
  return (
    <CandidateOrderSourceProvider value={source}>
      <CandidateOrderTable />
    </CandidateOrderSourceProvider>
  );
}

function CandidateOrderTable() {
  const source = useCandidateOrderSource();
  const { data, isLoading, error, refetch } = useCandidateOrderExams();
  const tableRef = useRef();
  const tableWrapperRef = useRef(null);
  const filters = useTableFilters(`${source.id}/candidate-order`, tableRef);
  const colDefs = useMemo(() => examCandidateOrderColDefs({ ActionComponent, examHeader: source.examHeader }), [source]);
  const rows = useMemo(
    () =>
      (data?.data ?? []).map((exam) => ({
        ...exam,
        order_status: exam.order?.status,
        order_method_label: exam.order?.method ? methodLabel(exam.order.method) : "—",
      })),
    [data],
  );

  if (isLoading) return <RectangleSkeleton width="100%" height="100%" speed={1} />;
  if (error) {
    return <QueryErrorState error={error} fallbackTitle="Couldn't load the exams" onRetry={refetch} />;
  }
  if (rows.length === 0) {
    return (
      <EmptyState
        mascot="empty"
        height="60dvh"
        title={source.emptyTitle}
        description={source.emptyText}
      />
    );
  }

  return (
    <div className="d-flex flex-column gap-2 h-100 pt-2">
      <TableToolbar
        filters={filters}
        tableRef={tableRef}
        searchPlaceholder={source.id === "resit" ? "Search resit exam" : "Search exam"}
        actions={<DownloadListsButton />}
      />
      <TableFilterLayout filters={filters} tableWrapperRef={tableWrapperRef}>
        <Table {...filters.gridProps} colDefs={colDefs} rowData={rows} ref={tableRef} />
      </TableFilterLayout>
    </div>
  );
}

/** Opens the download of the lists posted on exam days, for every specialty of one exam. */
function DownloadListsButton() {
  const source = useCandidateOrderSource();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" icon={Download} onClick={() => setOpen(true)}>
        <T>Download order</T>
      </Button>
      <Drawer isOpen={open} onClose={() => setOpen(false)} placement="right" size={DRAWER_SIZE.LG} title={source.download.drawerTitle}>
        {open && <DownloadCandidateLists handleClose={() => setOpen(false)} />}
      </Drawer>
    </>
  );
}

const ACTIONS = {
  configure: { component: ConfigureCandidateOrder, get title() { return tr("Candidate Order"); } },
  view: { component: CandidateHallLists, get title() { return tr("Hall Lists"); } },
  seating: { component: PaperSeating, get title() { return tr("Halls by Paper"); } },
};

function ActionComponent({ data: row }) {
  const [action, setAction] = useState(null);
  const configured = row?.order_status && row.order_status !== "not_configured";
  const close = () => setAction(null);
  const Content = action ? ACTIONS[action].component : null;

  return (
    <>
      <ActionButtonDropdown
        buttonContent={"Edit Actions"}
        style={"tableActionButton primary-background text-white font-size-sm px-2"}
      >
        <DropDownMenuItem
          className="remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
          onClick={() => setAction("configure")}
        >
          <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between gap-2">
            <span>{configured ? <T>Reorder candidates</T> : <T>Configure candidate order</T>}</span>
            <ListOrdered size={16} strokeWidth={1.5} />
          </div>
        </DropDownMenuItem>
        {configured && (
          <>
            <HorizontalLine />
            <DropDownMenuItem
              className="remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
              onClick={() => setAction("view")}
            >
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between gap-2">
                <span><T>View hall lists</T></span>
                <Users size={16} strokeWidth={1.5} />
              </div>
            </DropDownMenuItem>
            <HorizontalLine />
            <DropDownMenuItem
              className="remove-button-styles w-100 dropdown-item-table p-0 rounded-2 pointer-cursor"
              onClick={() => setAction("seating")}
            >
              <div className="px-2 d-flex flex-row align-items-center w-100 font-size-sm justify-content-between gap-2">
                <span><T>Halls by course and date</T></span>
                <CalendarDays size={16} strokeWidth={1.5} />
              </div>
            </DropDownMenuItem>
          </>
        )}
      </ActionButtonDropdown>
      <Drawer isOpen={Boolean(action)} onClose={close} placement="right" title={action ? ACTIONS[action].title : ""}>
        {Content && <Content key={action} drawerData={row} handleClose={close} />}
      </Drawer>
    </>
  );
}

export default ExamCandidateOrder;
