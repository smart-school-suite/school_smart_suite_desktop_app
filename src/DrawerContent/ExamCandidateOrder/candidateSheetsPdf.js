import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { toDate } from "../../components/CreationFlow/CreationFlow";
import { tr } from "../../i18n/T";
import { saveFile } from "../../utils/file/fileDownload";

/**
 * The lists posted on the walls on exam days, as one PDF (portrait A4, large
 * type so they read from a few steps away):
 *
 *   door lists      one page per hall per sitting: the hall, when, and each
 *                   group's candidates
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
  styles: { font: "helvetica", fontSize: 12, cellPadding: 2.2, textColor: INK, lineColor: LINE, lineWidth: 0.2 },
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

  hall.groups.forEach((group) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.setTextColor(...INK);
    if (y > pdf.internal.pageSize.getHeight() - 40) {
      pdf.addPage();
      y = MARGIN + 4;
    }
    pdf.text(groupTitle(group) || tr("Exam"), MARGIN, y);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(...MUTED);
    pdf.text(
      group.candidates.length
        ? tr("{{count}} candidates", { count: group.candidates.length })
        : tr("Room for {{count}} · candidate order not set yet", { count: group.seats }),
      MARGIN,
      y + 5,
    );

    if (group.candidates.length) {
      autoTable(pdf, {
        ...TABLE,
        startY: y + 8,
        head: [[tr("Matricule"), tr("Name")]],
        body: group.candidates.map((candidate) => [candidate.matricule ?? "—", listName(candidate)]),
        columnStyles: { 0: { cellWidth: 42 }, 1: { fontStyle: "bold" } },
      });
      y = pdf.lastAutoTable.finalY + 9;
    } else {
      y += 13;
    }
  });
}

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
    head: [[tr("Name"), tr("Matricule"), tr("Exam"), tr("Hall")]],
    body: rows.map((row) => [row.list_name, row.matricule ?? "—", groupTitle(row.group), row.hall_name ?? "—"]),
    styles: { ...TABLE.styles, fontSize: 11 },
    // Name and hall are what a student looks for: wide and bold; the exam is small print.
    columnStyles: {
      0: { cellWidth: 62, fontStyle: "bold" },
      1: { cellWidth: 30 },
      2: { fontSize: 8.5, textColor: MUTED },
      3: { cellWidth: 40, fontStyle: "bold" },
    },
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
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  sheetPages(sittings, { door, entrance }).forEach((page, index) => {
    if (index) pdf.addPage();
    if (page.kind === "entrance") entrancePages(pdf, { examLabel, sitting: page.sitting });
    else doorPage(pdf, { examLabel, sitting: page.sitting, hall: page.hall });
  });

  footers(pdf, tr("Printed {{date}}", { date: format(new Date(), "d MMM yyyy, HH:mm") }));
  return saveFile(new Uint8Array(pdf.output("arraybuffer")), fileName, "application/pdf");
}
