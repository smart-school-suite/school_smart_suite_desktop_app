import { ChevronRight, UserCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import T, { tr } from "../../i18n/T";
import AddExistingTeacher from "./AddExistingTeacher";
import CreateTeacher from "./CreateTeacher";

const CHOICES = [
  {
    mode: "create",
    icon: UserPlus,
    get title() { return tr("Register a new teacher"); },
    get description() { return tr("They have never had a teacher account. You enter their details, levels and qualifications."); },
  },
  {
    mode: "existing",
    icon: UserCheck,
    get title() { return tr("Add an existing teacher"); },
    get description() { return tr("They already teach in another of your branches, or in another institution. They keep the same account."); },
  },
];

/**
 * Adding a teacher to this branch: first whether they are new or already have
 * an account, then the matching form. Forms stay mounted once opened, so going
 * back and forth keeps what was typed.
 */
function AddTeacher({ handleClose }) {
  const [trail, setTrail] = useState(["choose"]);
  const [opened, setOpened] = useState({});
  // Carried from one form to the other when the person turns out to be known, or not.
  const [found, setFound] = useState(null);
  const [contact, setContact] = useState(null);
  const mode = trail[trail.length - 1];

  const open = (next) => {
    setOpened((current) => ({ ...current, [next]: true }));
    // A form already on the way here is returned to, not stacked again.
    setTrail((current) => (current.includes(next) ? current.slice(0, current.indexOf(next) + 1) : [...current, next]));
  };
  const back = () => setTrail((current) => (current.length > 1 ? current.slice(0, -1) : current));

  const panel = (name, content) =>
    opened[name] && (
      <div className={mode === name ? "d-flex flex-column flex-grow-1" : "d-none"} style={{ minHeight: 0 }}>
        {content}
      </div>
    );

  return (
    <div className="font-size-sm d-flex flex-column" style={{ flex: 1, minHeight: 0 }}>
      {mode === "choose" && (
        <div className="drawer-content p-3 d-flex flex-column gap-3">
          <div className="d-flex flex-column gap-1">
            <span className="fw-semibold font-size-md"><T>Who are you adding?</T></span>
            <span className="text-iron-500">
              <T>Not sure? Register them as new: we check for an existing account before you fill in the rest.</T>
            </span>
          </div>
          {CHOICES.map(({ mode: choice, icon: Icon, title, description }) => (
            <button
              key={choice}
              type="button"
              className="teacher-card teacher-card--selectable flex-row align-items-center gap-3 text-start w-100 h-auto"
              onClick={() => open(choice)}
            >
              <span className="teacher-card__avatar primary-background-50 color-primary"><Icon size={18} /></span>
              <span className="d-flex flex-column gap-1 flex-grow-1">
                <span className="fw-semibold font-size-sm">{title}</span>
                <span className="text-iron-500">{description}</span>
              </span>
              <ChevronRight size={18} className="text-iron-400 flex-shrink-0" />
            </button>
          ))}
        </div>
      )}
      {panel(
        "create",
        <CreateTeacher
          handleClose={handleClose}
          onBack={back}
          contact={contact}
          onUseExisting={(teacher) => {
            setFound(teacher);
            open("existing");
          }}
        />,
      )}
      {panel(
        "existing",
        <AddExistingTeacher
          handleClose={handleClose}
          onBack={back}
          found={found}
          onRegisterNew={(details) => {
            setContact(details);
            open("create");
          }}
        />,
      )}
    </div>
  );
}

export default AddTeacher;
