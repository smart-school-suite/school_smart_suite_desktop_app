import { useMutation } from "@tanstack/react-query";
import { lookupTeacher } from "../../services/teacher";

/** Whether someone already has a teacher account: data.status is new, existing, unconfirmed or in_branch. */
export const useLookupTeacher = () => useMutation({ mutationFn: lookupTeacher });
