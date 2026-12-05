/**
 * Heading of a dashboard section: a small eyebrow (the question it answers),
 * the title, one line of description, and optional controls on the right.
 */
export default function SectionHeader({ eyebrow, title, description, aside, id }) {
  return (
    <div className="sss-fin-section__head">
      <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
        {eyebrow && <span className="sss-fin-eyebrow">{eyebrow}</span>}
        <h2 className="sss-fin-section__title" id={id}>
          {title}
        </h2>
        {description && <span className="sss-fin-section__desc">{description}</span>}
      </div>
      {aside}
    </div>
  );
}
