import { Icon } from "@iconify/react";
import { useSelector } from "react-redux";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import { NotFoundError } from "../../components/errors/Error";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetSchoolBranchDetails } from "../../hooks/schoolBranch/useGetSchoolBranchDetail";
import UpdateSchoolBranchAbbreviation from "../../ModalContent/SchoolBranch/UpdateBranchAbbrevaition";
import UpdateSchoolBranchAddress from "../../ModalContent/SchoolBranch/UpdateBranchAddress";
import UpdateSchoolBranchCity from "../../ModalContent/SchoolBranch/UpdateBranchCity";
import UpdateSchoolBranchContactOne from "../../ModalContent/SchoolBranch/UpdateBranchContactOne";
import UpdateSchoolBranchContactTwo from "../../ModalContent/SchoolBranch/UpdateBranchContactTwo";
import UpdateSchoolBranchEmail from "../../ModalContent/SchoolBranch/UpdateBranchEmail";
import UpdateBranchPostalCode from "../../ModalContent/SchoolBranch/UpdateBranchPostalCode";
import UpdateSchoolBranchState from "../../ModalContent/SchoolBranch/UpdateBranchState";
import UpdateSchoolBranchWebsite from "../../ModalContent/SchoolBranch/UpdateBranchWebsite";
import { SettingsDivider } from "../../components/Settings/SettingsSection";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function SchoolBranch() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { data: schoolBranch, isLoading, error } = useGetSchoolBranchDetails();
  return (
    <>
      <div
        className="scroll-bar-sm over-flow-x-hidden over-flow-y-auto height-auto d-flex flex-column pe-1 gap-2"
        style={{ maxHeight: "84dvh" }}
      >
        {isLoading ? (
          [...Array(6)].map((_, index) => (
            <div className="d-flex flex-column gap-1" key={index}>
              <RectangleSkeleton width="20%" height="1dvh" />
              <RectangleSkeleton width="100%" height="20dvh" />
            </div>
          ))
        ) : error ? (
          <NotFoundError
            title={error.response.data.errors.title}
            description={error.response.data.errors.description}
          ></NotFoundError>
        ) : (
          <div className="d-flex flex-column justify-content-start gap-2">
            <div>
              <span
                className="my-1 fw-semibold"
                style={{ fontSize: "0.87rem" }}
              >
                <T>School Branch Details</T>
              </span>
              <div
                className={`${
                  darkMode ? "dark-bg" : "white-bg"
                } card p-2 border-none rounded-4 w-100 d-flex flex-column gap-1`}
                style={{ fontSize: "0.87rem" }}
              >
                <SettingsDivider />
                <div>
                  <ModalButton
                    action={{ modalContent: UpdateSchoolBranchAbbreviation }}
                    classname={`${
                      darkMode ? "gainsboro-color" : null
                    } d-flex flex-row w-100 align-items-center justify-content-between w-100 remove-button-style`}
                  >
                    <div className="d-flex flex-column text-start">
                      <span className="fw-semibold">
                        <T>School Branch Abbreviation</T>
                      </span>
                      <span className="gainsboro-color fw-light">
                        {schoolBranch.data.abbreviation}
                      </span>
                    </div>
                    <div>
                      <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                    </div>
                  </ModalButton>
                </div>
              </div>
            </div>
            <div>
              <span
                className="my-1 fw-semibold"
                style={{ fontSize: "0.87rem" }}
              >
                <T>Location Details</T>
              </span>
              <div
                className={`${
                  darkMode ? "dark-bg" : "white-bg"
                } card border-none px-2 py-3 rounded-4 w-100 d-flex flex-column gap-1`}
                style={{ fontSize: "0.87rem" }}
              >
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } w-100 d-flex flex-row align-items-center justify-content-between w-100 remove-button-style`}
                  action={{
                    modalContent: UpdateSchoolBranchAddress,
                  }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold"><T>Address</T></span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.address === null
                        ? tr("Add School Branch Address")
                        : schoolBranch.data.address}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
                <SettingsDivider />
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } w-100 d-flex flex-row align-items-center justify-content-between w-100 remove-button-style`}
                  action={{ modalContent: UpdateSchoolBranchState }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold"><T>State/Region</T></span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.state === null
                        ? tr("Add State Or Region")
                        : schoolBranch.data.state}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
                <SettingsDivider />
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } w-100 d-flex flex-row align-items-center justify-content-between w-100 remove-button-style`}
                  action={{ modalContent: UpdateSchoolBranchCity }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold"><T>City</T></span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.city === null
                        ? tr("Add City")
                        : schoolBranch.data.city}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
                <SettingsDivider />
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } w-100 d-flex flex-row align-items-center justify-content-between w-100 remove-button-style`}
                  action={{ modalContent: UpdateBranchPostalCode }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold"><T>Postal Code</T></span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.postal_code === null
                        ? tr("Add Postal Code")
                        : schoolBranch.data.postal_code}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
              </div>
            </div>
            <div>
              <span
                className="my-1 fw-semibold"
                style={{ fontSize: "0.87rem" }}
              >
                <T>Contact Details</T>
              </span>
              <div
                className={`${
                  darkMode ? "dark-bg" : "white-bg"
                } card border-none px-2 py-3 rounded-4 w-100 d-flex flex-column gap-1`}
                style={{ fontSize: "0.87rem" }}
              >
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } d-flex flex-row align-items-center justify-content-between pointer-cursor w-100 remove-button-style`}
                  action={{ modalContent: UpdateSchoolBranchContactOne }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold">
                      <T>Contact Phone Number One</T>
                    </span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.phone_one === null
                        ? tr("Add Phone Number")
                        : schoolBranch.data.phone_one}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
                <SettingsDivider />
                <ModalButton
                  classname={`${
                    darkMode ? "gainsboro-color" : null
                  } w-100 d-flex flex-row align-items-center justify-content-between w-100 remove-button-style`}
                  action={{ modalContent: UpdateSchoolBranchContactTwo }}
                >
                  <div className="d-flex flex-column text-start">
                    <span className="fw-semibold">
                      <T>Contact Phone Number Two</T>
                    </span>
                    <span className="gainsboro-color fw-light">
                      {schoolBranch.data.phone_two === null
                        ? tr("Add Phone Number")
                        : schoolBranch.data.phone_two}
                    </span>
                  </div>
                  <div>
                    <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                  </div>
                </ModalButton>
                <SettingsDivider />
                <div>
                  <ModalButton
                    classname={`${
                      darkMode ? "gainsboro-color" : null
                    } d-flex flex-row align-items-center justify-content-between pointer-cursor w-100 remove-button-style`}
                    action={{ modalContent: UpdateSchoolBranchEmail }}
                  >
                    <div className="d-flex flex-column text-start">
                      <span className="fw-semibold"><T>School E-mail</T></span>
                      <span className="gainsboro-color fw-light">
                        {schoolBranch.data.email === null
                          ? tr("Add E-mail")
                          : schoolBranch.data.email}
                      </span>
                    </div>
                    <div>
                      <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                    </div>
                  </ModalButton>
                </div>
                <SettingsDivider />
                <div>
                  <ModalButton
                    classname={`d-flex flex-row align-items-center justify-content-between pointer-cursor w-100 remove-button-style ${
                      darkMode ? "gainsboro-color" : null
                    }`}
                    action={{ modalContent: UpdateSchoolBranchWebsite }}
                  >
                    <div className="d-flex flex-column text-start">
                      <span className="fw-semibold"><T>Website</T></span>
                      <span className="gainsboro-color fw-light">
                        {schoolBranch.data.website === null
                          ? tr("Add Website")
                          : schoolBranch.data.website}
                      </span>
                    </div>
                    <div>
                      <Icon icon="iconamoon:edit-thin" width="24" height="24" />
                    </div>
                  </ModalButton>
                </div>
              </div>
            </div>
            <div>
              <span
                className="my-1 fw-semibold text-danger"
                style={{ fontSize: "0.87rem" }}
              >
                <T>Danger Zone</T>
              </span>
              <div
                className={`${
                  darkMode ? "dark-bg" : "white-bg"
                } card px-2 py-3 border-danger rounded-4 w-100 d-flex flex-column gap-1`}
                style={{ fontSize: "0.87rem" }}
              >
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <div className="d-flex flex-column">
                    <span className="fw-semibold text-danger">
                      <T>Delete School Branch</T>
                    </span>
                    <span className="gainsboro-color text-danger">
                      <T>Deleting this branch will remove all associated data.
                      Proceed with caution.</T>
                    </span>
                  </div>
                  <div>
                    <Button danger>
                      <T>Delete Branch</T>
                    </Button>
                  </div>
                </div>
                <SettingsDivider tone="danger" />
                <div className="d-flex flex-row align-items-center justify-content-between pointer-cursor">
                  <div className="d-flex flex-column">
                    <span className="fw-semibold"><T>Suspend School Branch</T></span>
                    <span className="gainsboro-color fw-light">
                      <T>Suspending this branch will disable its access but retain
                      its data</T>
                    </span>
                  </div>
                  <div>
                    <Button danger>
                      <T>Suspend School Branch</T>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
export default SchoolBranch;
