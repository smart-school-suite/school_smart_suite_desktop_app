import { changeSchoolAdminPassword } from "../../services/auth";
import { closeAfter, useElectionMutation } from "../election/useElectionMutation";

/** Change the signed-in admin's password; closes the drawer and toasts on success. */
export const useChangeSchoolAdminPassword = (handleClose) =>
  useElectionMutation({
    mutationFn: changeSchoolAdminPassword,
    successTitle: "Password Changed",
    successDescription: "Use your new password the next time you sign in.",
    onSuccess: closeAfter(handleClose),
  });
