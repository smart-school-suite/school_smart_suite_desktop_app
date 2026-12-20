import Button from "../../components/Buttons/Button";
import Pageloaderspinner from "../../components/Spinners/Spinners";
import T from "../../i18n/T";
function UserPermissions({ handleClose }) {
  const schoolAdminId = useSelector((state) => state.auth.user.id);
  const {
    data: data,
    isLoading,
    error,
  } = useFetchPermissionsBySchoolAdminQuery({ schoolAdminId: schoolAdminId });
  if (isLoading) {
    return <Pageloaderspinner />;
  }
  return (
    <>
      <div className="my-1">
        <h5><T>My Permissions</T></h5>
      </div>
      <div
        style={{
          maxHeight: "50dvh",
          height: "auto",
          overflowY: "scroll",
          scrollBehavior: "smooth",
        }}
      >
        {data.data.map((permission, index) => (
          <div className="d-flex flex-row align-items-center gap-4" key={index}>
            <div className="w-100 border-bottom">
              <div className="d-block">
                <p className="my-0">{replaceDashesWithSpaces(permission)}</p>
                <span className="font-size-sm gainsboro-color">
                  <T>Lorem ipsum, dolor sit amet consectetur adipisicing elit.
                  Aperiam, iure facilis. Officiis placea</T>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 d-flex justify-content-end gap-2 w-100">
        <Button variant="soft" block onClick={handleClose}>
          <T>Close</T>
        </Button>
      </div>
    </>
  );
}
export default UserPermissions;