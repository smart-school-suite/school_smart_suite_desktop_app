import { autoUpdate, offset, shift, useFloating } from "@floating-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleX, EllipsisVertical, SquareMousePointer } from "lucide-react";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { tr } from "../../i18n/T";

function BulkActionsToast({
  anchorRef,
  rowCount,
  label,
  dropDownItems,
  actionButton,
  resetAll,
}) {
  const [isToggled, setIsToggeled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalRef, setModalRef] = useState(null);

  const darkMode = useSelector((state) => state.theme.darkMode);

  const { refs: containerRefs, floatingStyles: containerFloatingStyles } =
    useFloating({
      placement: "bottom",
      strategy: "fixed",
      middleware: [
        offset(({ rects }) => -(rects.floating.height + 120)),
        shift({ padding: 16 }),
      ],
      whileElementsMounted: (reference, floating, update) =>
        autoUpdate(reference, floating, update, {
          animationFrame: true,
        }),
    });

  useEffect(() => {
    if (anchorRef?.current) {
      containerRefs.setReference(anchorRef.current);
    }
  }, [anchorRef, containerRefs]);

  const handleModalStateChange = (modalOpen, modalElementRef) => {
    setIsModalOpen(modalOpen);
    setModalRef(modalElementRef);
  };

  const toggleDropdown = () => {
    setIsToggeled((prev) => !prev);
  };

  return createPortal(
    <div
      ref={containerRefs.setFloating}
      style={{
        ...containerFloatingStyles,
        zIndex: 1020,
        width: "min(90%, 540px)",
      }}
    >
      <motion.div
        className="d-flex flex-column justify-content-center align-items-center"
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 32,
        }}
      >
        <div className="position-relative w-100 bulk-actions-toast">
          <AnimatePresence>
            {isToggled && dropDownItems && (
              <motion.div
                className="position-absolute end-0 bottom-100 mb-3"
                style={{
                  zIndex: 1081,
                  width: "50%",
                }}
                initial={{
                  opacity: 0,
                  y: 6,
                  scale: 0.98,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: 6,
                  scale: 0.98,
                }}
                transition={{
                  duration: 0.18,
                }}
              >
                <div className="me-2">
                  <div
                    className="bulk-actions-menu w-100 d-flex flex-column rounded-3 white-bg border p-2 shadow-sm overflow-x-hidden overflow-y-auto scroll-bar-sm"
                    style={{
                      maxHeight: "24dvh",
                    }}
                  >
                    {React.cloneElement(dropDownItems, {
                      onModalStateChange: handleModalStateChange,
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="w-100 p-2 rounded-3  text-iron-700 d-flex flex-row justify-content-between align-items-center shadow-sm bg-white border">
            <div className="d-flex flex-row align-items-center gap-3">
              <SquareMousePointer size={16}  strokeWidth={1.5}/>
              <span className="font-size-sm">
                {rowCount} {typeof label === "string" ? tr(label) : label}
              </span>
            </div>

            <div className="d-flex flex-row gap-1">
              {actionButton}

              {dropDownItems && (
                <button
                  type="button"
                  className={
                    darkMode
                      ? "text-iron-700 border-none transparent-bg"
                      : "border-none transparent-bg text-color"
                  }
                  onClick={toggleDropdown}
                  aria-label={tr("More actions")}
                >
                  <span className="pointer-cursor">
                    <EllipsisVertical size={22} strokeWidth={1.75} />
                  </span>
                </button>
              )}

              <button
                type="button"
                className={
                  darkMode
                    ? "text-iron-700 border-none transparent-bg"
                    : "border-none transparent-bg text-color"
                }
                onClick={resetAll}
                aria-label={tr("Clear selection")}
              >
                <span className="pointer-cursor">
                  <CircleX size={20} strokeWidth={1.5} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

export default BulkActionsToast;
