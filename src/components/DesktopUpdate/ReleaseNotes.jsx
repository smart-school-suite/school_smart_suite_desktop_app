import { parseReleaseNotes } from "../../utils/desktopUpdate/updateNotice";

/** Release notes as plain text blocks; never rendered as HTML. */
export default function ReleaseNotes({ notes, maxHeight = "10rem" }) {
  const blocks = parseReleaseNotes(notes);
  if (blocks.length === 0) return null;
  return (
    <div
      className="scroll-bar-sm over-flow-y-auto d-flex flex-column gap-1 font-size-xs"
      style={{ maxHeight, lineHeight: 1.5, overflowWrap: "anywhere" }}
      tabIndex={0}
    >
      {blocks.map(({ type, text }, index) => {
        if (type === "heading") return <span key={index} className="fw-semibold mt-1">{text}</span>;
        if (type === "item") {
          return (
            <span key={index} className="d-flex gap-2 text-iron-500">
              <span aria-hidden="true">•</span>
              <span>{text}</span>
            </span>
          );
        }
        return <span key={index} className="text-iron-500">{text}</span>;
      })}
    </div>
  );
}
