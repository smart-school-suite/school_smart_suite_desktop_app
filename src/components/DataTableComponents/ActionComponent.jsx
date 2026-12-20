import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
} from "@floating-ui/react";
import { EllipsisVertical } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { CSSTransition } from "react-transition-group";
import CustomModal from "../Modals/Modal";
import { tr } from "../../i18n/T";
function ActionButtonDropdown({ children, style, buttonContent }) {
  const [isToggled, setIsToggeled] = useState(false);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { refs, floatingStyles } = useFloating({
    placement: "bottom-end",
    middleware: [
      offset(5),
      flip(),
      shift(),
      size({
        apply({ elements }) {
          // Set the width of the floating element directly
          Object.assign(elements.floating.style, {
            width: `16vw`, // Set width to 30% of viewport width
          });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  });
  useEffect(() => {
    const handleClickOutSide = (event) => {
      if (
        !refs.reference.current?.contains(event.target) &&
        !refs.floating.current?.contains(event.target)
      ) {
        setIsToggeled(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutSide);
    return () => document.removeEventListener("mousedown", handleClickOutSide);
  }, [refs]);
  const toggleDropdown = () => {
    setIsToggeled((prevalue) => !prevalue);
  };
  return (
    <>
      <div className="position-relative d-flex w-100">
        <button
          ref={refs.setReference}
          onClick={() => {
            toggleDropdown();
          }}
          className={`${(style ?? "").replace(/\btext-white\b/g, "")} ${darkMode ? "text-white" : "text-iron-700"}`}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label={tr("Row actions")}
        >
          <EllipsisVertical size={20} strokeWidth={1.75} />
        </button>
        <CSSTransition
          in={isToggled}
          timeout={300}
          classNames="dropdown"
          unmountOnExit
        >
          <div
            ref={refs.setFloating}
            style={{...floatingStyles, borderRadius:"0.85rem", gap:"0.8rem"}}
            className={`${darkMode ? "dark-bg dark-mode-border" : "border"} action-dropdown-menu dropdown-menu show position-absolute shadow-sm py-3 d-flex flex-column `}
          >
            {children}
          </div>
        </CSSTransition>
      </div>
    </>
  );
}
export default React.memo(ActionButtonDropdown);

export function ModalButton({
  action,
  children,
  classname,
  style,
  rowData,
  resetAll,
  size,
  bulkData,
  fullscreen,
  closeOnOutsideClick = true,
  closeOnEscape = true,
}) {
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);

  const handleShow = (Component) => {
    setModalContent(
      <Component
        handleClose={handleClose}
        rowData={rowData}
        resetAll={resetAll}
        bulkData={bulkData}
      />,
    );
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setModalContent(null);
  };

  return (
    <>
      <div>
        <div
          className={[classname, "pointer-cursor"].filter(Boolean).join(" ")}
          style={{...style}}
          onClick={(e) => {
            e.stopPropagation();
            handleShow(action.modalContent);
          }}
        >
          {children}
        </div>
      </div>
      <CustomModal
        show={showModal}
        handleClose={handleClose}
        size={size}
        fullscreen={fullscreen}
        closeOnOutsideClick={closeOnOutsideClick}
        closeOnEscape={closeOnEscape}
      >
        {modalContent}
      </CustomModal>
    </>
  );
}

export function DropDownMenuItem({ children, onClick, className, ...props }) {
  return (
    <button className={className} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
