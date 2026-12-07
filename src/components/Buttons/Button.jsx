import { createElement, forwardRef, isValidElement } from "react";
import { CircleX } from "lucide-react";
import { Icon } from "@iconify/react";

/**
 * The application's button. Every clickable action that looks like a button
 * uses this component; styles live in the `.sss-btn` block of global.css.
 *
 *   <Button onClick={save}>Save</Button>
 *   <Button variant="secondary" onClick={handleClose}>Cancel</Button>
 *   <Button icon={Plus}>Add course</Button>
 *   <Button loading={isPending} onClick={submit}>Create</Button>
 *   <Button variant="ghost" danger icon={Trash2} aria-label="Delete" />
 *
 * variant  pressable (default: raised, tactile brand button for every call
 *          to action) | primary (the same colour, flat) | secondary (white,
 *          bordered, raised) | outline (brand border, lightly raised; an
 *          alternative action next to a CTA) | soft (tinted) | ghost (no
 *          fill, barely raised) | link (inline text)
 * danger   red version of any variant (destructive actions)
 * size     md (default, 36px) | sm (32px: compact rows, cards, table toolbars)
 *          | lg (44px: auth forms, landing CTAs)
 * shape    rounded (default) | pill | circle (icon-only, round)
 * icon / iconRight  a Lucide icon component, an Iconify name ("lucide:plus"),
 *          or any element; components and names are sized for you
 * loading  shows a spinner, keeps the button's width, disables it
 * block    full width
 * href     renders a link (<a>) that looks like a button, e.g. "Contact sales"
 *
 * With no children the button is icon-only (square, or round with
 * shape="circle") and needs an `aria-label`.
 *
 * `className` is for layout only (w-50, ms-auto, mt-2, flex-shrink-0…).
 * Need a new look? Add a variant here instead of restyling one usage.
 *
 * Not for controls that only behave like buttons: selectable cards, chips
 * and toggles (aria-pressed), tabs, segmented controls, menu rows and editor
 * toolbars stay native <button>s with their own component styles.
 */
const ICON_SIZE = { sm: 14, md: 16, lg: 18 };

function renderIcon(icon, size) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === "string") return <Icon icon={icon} width={size} height={size} aria-hidden="true" />;
  return createElement(icon, { size, "aria-hidden": true, focusable: "false" });
}

function hasContent(children) {
  if (Array.isArray(children)) return children.some(hasContent);
  return children !== null && children !== undefined && children !== false && children !== "";
}

const Button = forwardRef(function Button(
  {
    variant = "pressable",
    size = "md",
    shape = "rounded",
    danger = false,
    block = false,
    icon,
    iconRight,
    loading = false,
    disabled = false,
    type = "button",
    className,
    children,
    ...rest
  },
  ref,
) {
  const iconOnly = !hasContent(children);
  if (import.meta.env.DEV && iconOnly && !rest["aria-label"] && !rest["aria-labelledby"] && !rest.title) {
    console.warn("Button: icon-only buttons need an aria-label.");
  }

  const classes = [
    "sss-btn",
    `sss-btn--${variant}`,
    `sss-btn--${size}`,
    shape !== "rounded" && `sss-btn--${shape}`,
    iconOnly && "sss-btn--icon-only",
    danger && "sss-btn--danger",
    block && "sss-btn--block",
    loading && "sss-btn--loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconSize = ICON_SIZE[size] ?? ICON_SIZE.md;
  const content = (
    <>
      {loading && <span className="sss-btn__spinner spinner-border" aria-hidden="true" />}
      {renderIcon(icon, iconSize)}
      {children}
      {renderIcon(iconRight, iconSize)}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <a ref={ref} className={classes} aria-disabled={disabled || undefined} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
});

export default Button;

/** Round "close" button used in dialog and panel headers. */
export const CloseButton = forwardRef(function CloseButton(
  { label = "Close", size = "sm", ...rest },
  ref,
) {
  return (
    <Button
      ref={ref}
      variant="secondary"
      shape="circle"
      size={size}
      icon={CircleX}
      aria-label={label}
      title={label}
      {...rest}
    />
  );
});
