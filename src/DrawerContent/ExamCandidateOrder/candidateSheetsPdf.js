import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { toDate } from "../../components/CreationFlow/CreationFlow";
import { tr } from "../../i18n/T";
import { saveFile } from "../../utils/file/fileDownload";

/**
 * The lists posted on the walls on exam days, as one PDF (landscape A4, large
 * type so they read from a few steps away). Every row names the candidate in
 * full, with their specialty, level, course title and course code, so two
 * students with the same name can't be confused:
 *
 *   door lists      one page per hall per sitting: the hall, when, and
 *                   everyone who sits in it
 *   entrance lists  per sitting, every candidate A to Z with their hall, for
 *                   the main notice board
 *
 * Candidates are shared among halls by hall capacity only. The app does not
 * know how a school seats candidates inside a hall, so the lists give a hall,
 * never a seat, and say that the invigilators seat them.
 *
 * `sittings` come from the candidate sheets endpoint.
 */

/** What every list says about seating; the preview shows the same words. */
export const sheetCopy = {
  get entranceTitle() { return tr("Find your hall"); },
  get entranceNotice() { return tr("Find your name, then go to your hall. The invigilators will show you to a seat."); },
  get doorNotice() { return tr("Candidates are given this hall by its capacity. The invigilators show each candidate to a seat."); },
};

const MARGIN = 14;
const INK = [24, 24, 27];
const MUTED = [113, 113, 122];
const LINE = [212, 212, 216];
const HEAD = [244, 244, 245];

export const sittingDate = (sitting, pattern = "EEEE d MMMM yyyy") => {
  const date = toDate(sitting?.date);
  return date ? format(date, pattern) : sitting?.date ?? "";
};

export const sittingTime = (sitting) => `${sitting.start_time} – ${sitting.end_time}`;

export const groupTitle = (group) =>
  [
    [group.specialty_name, group.level_name].filter(Boolean).join(" "),
    group.course_title ? `${group.course_title}${group.course_code ? ` (${group.course_code})` : ""}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

/** "ABANDA Marie": last name first, as school lists are read and sorted. */
export const listName = (candidate) => {
  const last = candidate.last_name?.trim();
  const first = candidate.first_name?.trim();
  return last ? [last.toUpperCase(), first].filter(Boolean).join(" ") : candidate.name ?? "";
};

/**
 * The columns of each list. Each row is a candidate with its `group` (their
 * specialty, level and course) and, on the entrance list, `hall_name`. The
 * preview shows the same columns.
 */
const IDENTITY = [
  { key: "specialty", get header() { return tr("Specialty"); }, value: (row) => row.group.specialty_name ?? "—", pdf: {} },
  { key: "level", get header() { return tr("Level"); }, value: (row) => row.group.level_name ?? "—", pdf: { cellWidth: 26 } },
  { key: "course", get header() { return tr("Course title"); }, value: (row) => row.group.course_title ?? "—", pdf: {} },
  { key: "code", get header() { return tr("Course code"); }, value: (row) => row.group.course_code ?? "—", pdf: { cellWidth: 28 } },
];
const NAME = { key: "name", get header() { return tr("Full name"); }, value: (row) => listName(row), pdf: { cellWidth: 60, fontStyle: "bold" }, strong: true };
const MATRICULE = { key: "matricule", get header() { return tr("Matricule"); }, value: (row) => row.matricule ?? "—", pdf: { cellWidth: 30 } };
const HALL = { key: "hall", get header() { return tr("Hall"); }, value: (row) => row.hall_name ?? "—", pdf: { cellWidth: 36, fontStyle: "bold" }, strong: true };

export const SHEET_COLUMNS = {
  // A student looks for their name, then reads their hall.
  entrance: [NAME, MATRICULE, ...IDENTITY, HALL],
  // An invigilator calls the roll by matricule and name.
  door: [MATRICULE, NAME, ...IDENTITY],
};

/** A hall's candidates, group after group, each with its group. */
export const doorRows = (hall) =>
  hall.groups.flatMap((group) => group.candidates.map((candidate) => ({ ...candidate, group })));

/** A hall's groups with no candidate order yet: they print as a note, not as rows. */
export const unorderedGroups = (hall) => hall.groups.filter((group) => group.candidates.length === 0);

/** "Networking Level 200 · Network Fundamentals (NET201): room for 3, candidate order not set yet". */
export const unorderedNote = (group) =>
  tr("{{exam}}: room for {{count}}, candidate order not set yet", { exam: groupTitle(group) || tr("Exam"), count: group.seats });

/** Everyone given a hall in a sitting, A to Z by last name, with their hall. */
export function entranceRows(sitting) {
  return sitting.halls
    .flatMap((hall) =>
      hall.groups.flatMap((group) =>
        group.candidates.map((candidate) => ({ ...candidate, list_name: listName(candidate), hall_name: hall.hall_name, group })),
      ),
    )
    .sort((a, b) => a.list_name.localeCompare(b.list_name, undefined, { sensitivity: "base" }));
}

function header(pdf, { kicker, title, lines }) {
  const width = pdf.internal.pageSize.getWidth();
  let y = MARGIN + 2;
  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(kicker, MARGIN, y);
  y += 10;
  pdf.setTextColor(...INK);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(26);
  pdf.text(pdf.splitTextToSize(title, width - MARGIN * 2), MARGIN, y);
  y += 9;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(13);
  lines.filter(Boolean).forEach((line) => {
    // Long lines (the seating notice) wrap within the margins.
    const wrapped = pdf.splitTextToSize(line, width - MARGIN * 2);
    pdf.text(wrapped, MARGIN, y);
    y += 6.5 * wrapped.length;
  });
  pdf.setDrawColor(...LINE);
  pdf.line(MARGIN, y, width - MARGIN, y);
  return y + 5;
}

const TABLE = {
  theme: "grid",
  margin: { left: MARGIN, right: MARGIN, bottom: MARGIN + 6 },
  styles: { font: "helvetica", fontSize: 11, cellPadding: 2, textColor: INK, lineColor: LINE, lineWidth: 0.2 },
  headStyles: { fillColor: HEAD, textColor: INK, fontStyle: "bold", fontSize: 11 },
};

function doorPage(pdf, { examLabel, sitting, hall }) {
  let y = header(pdf, {
    kicker: examLabel,
    title: hall.hall_name ?? tr("Hall"),
    lines: [
      [hall.hall_location, `${sittingDate(sitting)}, ${sittingTime(sitting)}`].filter(Boolean).join("  ·  "),
      tr("{{count}} candidates", { count: hall.candidate_count }),
      sheetCopy.doorNotice,
    ],
  });

  const rows = doorRows(hall);
  if (rows.length) {
    autoTable(pdf, {
      ...TABLE,
      startY: y,
      head: [SHEET_COLUMNS.door.map((column) => column.header)],
      body: rows.map((row) => SHEET_COLUMNS.door.map((column) => column.value(row))),
      columnStyles: columnStyles(SHEET_COLUMNS.door),
    });
    y = pdf.lastAutoTable.finalY + 7;
  }

  // Groups not ordered yet have no names: say how many the hall keeps for them.
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(...MUTED);
  unorderedGroups(hall).forEach((group) => {
    const wrapped = pdf.splitTextToSize(unorderedNote(group), pdf.internal.pageSize.getWidth() - MARGIN * 2);
    pdf.text(wrapped, MARGIN, y);
    y += 5 * wrapped.length;
  });
}

const columnStyles = (columns) => Object.fromEntries(columns.map((column, index) => [index, column.pdf]));

function entrancePages(pdf, { examLabel, sitting }) {
  const rows = entranceRows(sitting);
  const y = header(pdf, {
    kicker: examLabel,
    title: sheetCopy.entranceTitle,
    lines: [`${sittingDate(sitting)}, ${sittingTime(sitting)}`, sheetCopy.entranceNotice],
  });
  autoTable(pdf, {
    ...TABLE,
    startY: y,
    head: [SHEET_COLUMNS.entrance.map((column) => column.header)],
    body: rows.map((row) => SHEET_COLUMNS.entrance.map((column) => column.value(row))),
    columnStyles: columnStyles(SHEET_COLUMNS.entrance),
  });
}

function footers(pdf, note) {
  const pages = pdf.getNumberOfPages();
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text(note, MARGIN, height - MARGIN + 4);
    pdf.text(`${page} / ${pages}`, width - MARGIN, height - MARGIN + 4, { align: "right" });
  }
}

/**
 * The pages to print, in order: per sitting, its entrance list (when anyone
 * has a hall), then one door list per hall. The preview and the PDF both read
 * this, so what is previewed is what prints.
 */
export function sheetPages(sittings, { door, entrance }) {
  return sittings.flatMap((sitting) => [
    ...(entrance && sitting.halls.some((hall) => hall.candidate_count > 0)
      ? [{ key: `${sitting.key}|entrance`, kind: "entrance", sitting }]
      : []),
    ...(door ? sitting.halls.map((hall) => ({ key: `${sitting.key}|${hall.hall_id}`, kind: "door", sitting, hall })) : []),
  ]);
}

/**
 * Builds the PDF in the app and saves it the app's way: the native Save As
 * dialog on the desktop (a plain download in a browser).
 * @param {{ examLabel: string, sittings: object[], door: boolean, entrance: boolean, fileName: string }} options
 * @returns {Promise<{success: boolean, cancelled: boolean, path?: string}>}
 */
export async function downloadCandidateSheets({ examLabel, sittings, door, entrance, fileName }) {
  // Landscape: seven columns stay readable from a few steps away.
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  sheetPages(sittings, { door, entrance }).forEach((page, index) => {
    if (index) pdf.addPage();
    if (page.kind === "entrance") entrancePages(pdf, { examLabel, sitting: page.sitting });
    else doorPage(pdf, { examLabel, sitting: page.sitting, hall: page.hall });
  });

  footers(pdf, tr("Printed {{date}}", { date: format(new Date(), "d MMM yyyy, HH:mm") }));
  return saveFile(new Uint8Array(pdf.output("arraybuffer")), fileName, "application/pdf");
}
