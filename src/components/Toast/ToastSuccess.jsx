import { Icon } from "@iconify/react";
import { useSelector } from "react-redux";
import TextDisplay from "../TextComponents/TextDisplay";
import { X } from "lucide-react";
/** `action`: optional { label, onClick }, e.g. an Undo button under the text. */
function ToastSuccess({ title, description, closeToast, action }) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <>
      <div
        className={`${darkMode ? "dark-bg-light dark-mode-text dark-mode-border" : "bg-white border"} toast-custom shadow-sm p-2`}
      >
        <div className="d-flex flex-row align-items-start w-100 gap-2">
          <div style={{ width: "5%" }}>
            <Icon icon="icon-park-outline:check-one" className="text-success" />
          </div>
          <div className="d-flex flex-column" style={{ width: "95%" }}>
            <div className="d-flex flex-row align-items-center w-100 justify-content-between">
              <div className="d-flex flex-row align-items-center font-size-sm gap-2">
                <span>
                  <Icon icon="oui:generate" />
                </span>
                <span className="fw-bolder">{title}</span>
              </div>
              {closeToast && (
                <button className="border-none bg-transparent"
                 onClick={() => closeToast()}
                >
                  <span>
                    <X size={16} />
                  </span>
                </button>
              )}
            </div>
            <div className="font-size-sm fw-light">
              <TextDisplay content={description} maxLength={70} />
            </div>
            {action && (
              <button
                type="button"
                className="align-self-start border-0 bg-transparent p-0 mt-1 font-size-sm fw-semibold text-primary"
                onClick={action.onClick}
              >
                {action.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default ToastSuccess;
