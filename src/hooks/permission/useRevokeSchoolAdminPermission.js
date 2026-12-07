import { useMutation, useQueryClient } from "@tanstack/react-query";
import { revokePermission } from "../../services/permission";

export const useRevokeSchoolAdminPermissions = () => {
    const queryClient = useQueryClient();
    return useMutation({
         mutationFn:({schoolAdminId, permissions}) => revokePermission(schoolAdminId, {permissions:permissions}),
        onSuccess:(_, { schoolAdminId }) => {
            queryClient.invalidateQueries({ queryKey:["schoolAdminPermission", schoolAdminId] })
            queryClient.removeQueries({ queryKey:["assignablePermissions", schoolAdminId]})
        }
    })
}