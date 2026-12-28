import { UserPlus } from "lucide-react";
import Button from "../Buttons/Button";
import DrawerTrigger from "../drawer/DrawerTrigger";
import AddTeacher from "../../DrawerContent/Teacher/AddTeacher";
import T, { tr } from "../../i18n/T";

/** Opens the drawer for adding a teacher, new or existing. A stray click outside doesn't lose the form. */
export default function AddTeacherButton() {
  return (
    <DrawerTrigger title={tr("Add Teacher")} placement="right" drawerChildren={AddTeacher} size="lg" closeOnOutsideClick={false}>
      <Button icon={UserPlus}><T>Add Teacher</T></Button>
    </DrawerTrigger>
  );
}
