import { motion } from "framer-motion";
import { Check, ChevronRight, Users } from "lucide-react";
import { useState } from "react";
import T from "../../i18n/T";

/**
 * A group of election participants (students, teachers, ...): tick it, then
 * configure who in it may take part (`onConfigure(cardKey)`).
 */
export const tokens = {
  blue: "#0EA7E9",
  blueTint: "#EAF7FD",
  ink: "#083049",
  inkSoft: "rgba(8,48,73,0.62)",
  inkFaint: "rgba(8,48,73,0.38)",
  surface: "#F9F9F9",
  border: "rgba(8,48,73,0.09)",
  borderStrong: "rgba(8,48,73,0.16)",
  green: "#1D9A6C",
  greenTint: "#E8F7F1",
};

function Checkbox({ selected }) {
  return (
    <div
      style={{
        width: 18,
        height: 18,
        borderRadius: 5,
        border: `1.5px solid ${selected ? tokens.blue : tokens.borderStrong}`,
        background: selected ? tokens.blue : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transition: "all 120ms ease",
      }}
    >
      {selected && <Check size={12} color="#fff" strokeWidth={3} />}
    </div>
  );
}

export function AudienceCard({
  cardKey,
  icon: IconComp,
  title,
  description,
  count,
  countLabel,
  footer,
  selected,
  onSelect,
  onConfigure,
}) {
  const [hovered, setHovered] = useState(false);

  const handleConfigureClick = (e) => {
    e.stopPropagation();
    if (e.type === "keydown") e.preventDefault();
    if (!selected) {
      onSelect();
    }
    onConfigure?.(cardKey);
  };

  return (
    <motion.div
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect()}
      style={{
        fontFamily: "'Poppins', sans-serif",
        background: selected ? tokens.blueTint : "#fff",
        border: `1.5px solid ${
          selected ? tokens.blue : hovered ? tokens.borderStrong : tokens.border
        }`,
        borderRadius: 16,
        padding: "18px 20px",
        cursor: "pointer",
        boxShadow:
          hovered && !selected ? "0 4px 16px rgba(8,48,73,0.07)" : "none",
        transition:
          "background 140ms ease, border-color 140ms ease, box-shadow 140ms ease",
        userSelect: "none",
      }}
      whileHover={{ scale: 1.005 }}
      whileTap={{ scale: 0.995 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            minWidth: 0,
          }}
        >
          <Checkbox selected={selected} />
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: selected ? "#fff" : tokens.surface,
              border: selected ? "none" : `1px solid ${tokens.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <IconComp size={17} color={tokens.blue} strokeWidth={2} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: tokens.ink }}>
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 11px",
            borderRadius: 999,
            background: selected ? "#fff" : tokens.surface,
            flexShrink: 0,
          }}
        >
          <Users size={12} color={tokens.inkSoft} strokeWidth={2} />
          <span style={{ fontSize: 12, fontWeight: 700, color: tokens.ink }}>
            {count.toLocaleString()}
          </span>
          <span
            style={{ fontSize: 11.5, color: tokens.inkFaint, fontWeight: 500 }}
          >
            {countLabel}
          </span>
        </div>
      </div>

      <div
        style={{
          fontSize: 12.5,
          color: tokens.inkSoft,
          lineHeight: 1.55,
          paddingLeft: 62,
          marginBottom: footer ? 12 : 0,
        }}
      >
        {description}
      </div>

      {footer && (
        <div
          style={{
            paddingLeft: 62,
            paddingTop: 12,
            borderTop: `1px solid ${
              selected ? "rgba(14,167,233,0.18)" : tokens.border
            }`,
          }}
        >
          {footer.type === "info" ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: tokens.green,
                fontWeight: 600,
              }}
            >
              <Check size={13} strokeWidth={3} />
              {footer.label}
            </div>
          ) : selected ? (
            <div
              role="button"
              tabIndex={0}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12.5,
                color: tokens.blue,
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={handleConfigureClick}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") && handleConfigureClick(e)
              }
            >
              <span>{footer.label}</span>
              <ChevronRight size={14} strokeWidth={2.5} />
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12.5,
                fontStyle: "italic",
                color: tokens.inkFaint,
              }}
            >
              <span><T>Select Audience Before Configuring Target</T></span>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
