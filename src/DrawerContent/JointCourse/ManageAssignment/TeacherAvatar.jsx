import { initials } from "../../../utils/jointCourse/teacherAssignment";

const SIZES = {
  sm: { box: "1.5rem", font: "0.625rem" },
  md: { box: "2rem", font: "0.75rem" },
  lg: { box: "2.5rem", font: "0.875rem" },
};

function TeacherAvatar({ teacher, size = "md" }) {
  const { box, font } = SIZES[size] ?? SIZES.md;
  return (
    <span
      className="bg-primary-100 text-primary-500 rounded-circle fw-semibold flex-shrink-0"
      style={{ width: box, height: box, fontSize: font, display: "grid", placeItems: "center" }}
    >
      {initials(teacher)}
    </span>
  );
}

export default TeacherAvatar;
