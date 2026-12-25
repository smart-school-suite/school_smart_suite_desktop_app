import { Icon } from "@iconify/react";
import { useState, useMemo, useEffect } from "react";
import { useAddTeacherSpecialtyPreference } from "../../hooks/teacher/useAddTeacherSpecialtyPreference";
import { useGetAvialableSpecialtyPreference } from "../../hooks/teacher/useGetAvailableSpecialtyPreference";
import { useGetTeacherSpecialtyPreference } from "../../hooks/teacher/useGetTeacherSpecialtyPreference";
import { useRemoveSpecialtyPreference } from "../../hooks/teacher/useRemoveSpecialtyPreference";
import { useSelector } from "react-redux";
import { NotFoundError } from "../../components/errors/Error";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function ManageTeacherSpecialtyPreference({ rowData, handleClose }) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [toggle, setToggle] = useState({
    addablePreferences: true,
    removeablePreferences: false,
    addedPreferences: false,
  });

  const handleToggle = (activeTab) => {
    setToggle({
      addablePreferences: activeTab === "addablePreferences",
      removeablePreferences: activeTab === "removeablePreferences",
      addedPreferences: activeTab === "addedPreferences",
    });
  };

  const toggleOptions = [
    { key: "addablePreferences", label: tr("Addable Preferences") },
    { key: "removeablePreferences", label: tr("Removable Preferences") },
    { key: "addedPreferences", label: tr("Added Preferences") },
  ];
  return (
    <>
      <div>
        <div className="d-flex flex-row align-items-center justify-content-between mb-3">
          <span><T>Manage Teacher Specialty Preferences</T></span>
          <span onClick={handleClose} style={{ cursor: "pointer" }}>
            <Icon icon="proicons:cancel" />
          </span>
        </div>
        <div
          className={`${
            darkMode
              ? "dark-bg-light dark-mode-border"
              : "primary-background-50"
          } d-flex gap-2 flex-row my-2 rounded-2`}
        >
          {toggleOptions.map((option) => (
            <button
              key={option.key}
              className={`permission-toggle ${
                toggle[option.key]
                  ? "permission-toggle-active rounded-2 font-size-sm"
                  : "border-none bg-transparent color-primary font-size-sm"
              }`}
              onClick={() => handleToggle(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {toggle.addablePreferences ? (
          <AddablePreferences teacherId={rowData.id} />
        ) : toggle.removeablePreferences ? (
          <RemovablePreferences teacherId={rowData.id} />
        ) : toggle.addedPreferences ? (
          <AddedPreferences teacherId={rowData.id} />
        ) : null}
      </div>
    </>
  );
}
export default ManageTeacherSpecialtyPreference;

function AddablePreferences({ teacherId }) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const {
    data: specialtiesData,
    isLoading,
    error: specialtyError,
  } = useGetAvialableSpecialtyPreference(teacherId);
  const { mutate: addPreference, isPending } =
    useAddTeacherSpecialtyPreference();
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState(new Set());

  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const allSpecialties = useMemo(() => {
    return specialtiesData?.data || [];
  }, [specialtiesData]);

  const allOriginalSpecialtyIds = useMemo(() => {
    return allSpecialties.map((item) => item.id);
  }, [allSpecialties]);

  const filteredSpecialties = useMemo(() => {
    if (!debouncedSearchTerm) {
      return allSpecialties;
    }

    const lowercasedSearchTerm = debouncedSearchTerm.toLowerCase();

    return allSpecialties.filter(
      (specialty) =>
        specialty.specialty_name.toLowerCase().includes(lowercasedSearchTerm) ||
        specialty.level_name.toLowerCase().includes(lowercasedSearchTerm)
    );
  }, [allSpecialties, debouncedSearchTerm]);

  const areAllSpecialtiesSelected = useMemo(() => {
    if (allOriginalSpecialtyIds.length === 0) return false;
    return allOriginalSpecialtyIds.every((id) => selectedSpecialtyIds.has(id));
  }, [allOriginalSpecialtyIds, selectedSpecialtyIds]);

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedSpecialtyIds(new Set(allOriginalSpecialtyIds));
    } else {
      setSelectedSpecialtyIds(new Set());
    }
  };

  const handleSelectSpecialty = (specialtyId, event) => {
    setSelectedSpecialtyIds((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (event.target.checked) {
        newSelected.add(specialtyId);
      } else {
        newSelected.delete(specialtyId);
      }
      return newSelected;
    });
  };

  const selectAllCheckboxRef = useMemo(() => {
    const ref = (element) => {
      if (element) {
        element.indeterminate =
          selectedSpecialtyIds.size > 0 && !areAllSpecialtiesSelected;
      }
    };
    return ref;
  }, [selectedSpecialtyIds, areAllSpecialtiesSelected]);

  return (
    <>
      {isLoading ? (
        <div className="d-flex flex-column gap-2 modal-content-child px-2">
          <div className="d-flex flex-column">
            <RectangleSkeleton width="100%" height="5dvh" />
          </div>
          {[...Array(20)].map((_, index) => (
            <div
              className="d-flex flex-row align-items-center justify-content-between w-100"
              key={index}
            >
              <div className="d-flex flex-column gap-1">
                <RectangleSkeleton width="50%" height="1dvh" />
                <RectangleSkeleton width="20%" height="1dvh" />
              </div>
              <div>
                <RectangleSkeleton width="20px" height="20px" />
              </div>
            </div>
          ))}
        </div>
      ) : specialtyError ? (
        <NotFoundError
          title={translateServer(specialtyError?.response?.data?.errors?.title)}
          description={translateServer(specialtyError?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <>
          <div className="d-flex flex-row align-items-center justify-content-end">
            <div className="d-flex align-items-center gap-2">
              <span className="font-size-sm"><T>Select All</T></span>
              <div>
                <input
                  type="checkbox"
                  className={`${
                    darkMode ? "dark-bg-light dark-mode-border" : null
                  } form-check-input`}
                  checked={areAllSpecialtiesSelected}
                  onChange={handleSelectAll}
                  ref={selectAllCheckboxRef}
                />
              </div>
            </div>
          </div>
          <div className="my-2">
            <input
              type="search"
              className={`${
                darkMode ? "dark-mode-input" : "null"
              } w-100 form-control font-size-sm`}
              placeholder={tr("Search Specialty")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="modal-content-child pe-2">
            <div className="d-flex flex-column gap-3">
              {filteredSpecialties.length === 0 && !isFetching ? (
                <div className="text-center mt-4">
                  {debouncedSearchTerm
                    ? tr("No matching specialties found.")
                    : tr("No specialties available.")}
                </div>
              ) : (
                filteredSpecialties.map((item) => (
                  <div
                    className="d-flex flex-row w-100 align-items-center justify-content-between"
                    key={item.id}
                  >
                    <div className="d-flex flex-column gap-1">
                      <span className="font-size-sm fw-semibold">
                        {item.specialty_name}
                      </span>
                      <span className="font-size-sm fw-light">
                        {item.level_name}
                      </span>
                    </div>
                    <div>
                      <input
                        type="checkbox"
                        className={`${
                          darkMode ? "dark-bg-light dark-mode-border" : null
                        } form-check-input`}
                        checked={selectedSpecialtyIds.has(item.id)}
                        onChange={(e) => handleSelectSpecialty(item.id, e)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <Button
            block
            className="mt-4"
            onClick={() => {
              const formattedData = Array.from(selectedSpecialtyIds).map(
                (specialtyId) => ({
                  specialty_id: specialtyId,
                  teacher_id: teacherId,
                })
              );

              clearFormError();
              addPreference(formattedData, { onError: handleServerError });
            }}
            disabled={selectedSpecialtyIds.size === 0}
            loading={isPending}
          >
            <T>Add Preferences</T>
          </Button>
        </>
      )}
    </>
  );
}

function RemovablePreferences({ teacherId }) {
  const {
    data: specialtiesData,
    isLoading,
    error: preferenceError,
  } = useGetTeacherSpecialtyPreference(teacherId);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { mutate: removePreference, isPending } =
    useRemoveSpecialtyPreference();
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState(new Set());

  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const allSpecialties = useMemo(() => {
    return specialtiesData?.data || [];
  }, [specialtiesData]);

  const allOriginalSpecialtyIds = useMemo(() => {
    return allSpecialties.map((item) => item.id);
  }, [allSpecialties]);

  const filteredSpecialties = useMemo(() => {
    if (!debouncedSearchTerm) {
      return allSpecialties;
    }

    const lowercasedSearchTerm = debouncedSearchTerm.toLowerCase();

    return allSpecialties.filter(
      (specialty) =>
        specialty.specialty_name.toLowerCase().includes(lowercasedSearchTerm) ||
        specialty.level_name.toLowerCase().includes(lowercasedSearchTerm)
    );
  }, [allSpecialties, debouncedSearchTerm]);

  const areAllSpecialtiesSelected = useMemo(() => {
    if (allOriginalSpecialtyIds.length === 0) return false;
    return allOriginalSpecialtyIds.every((id) => selectedSpecialtyIds.has(id));
  }, [allOriginalSpecialtyIds, selectedSpecialtyIds]);

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedSpecialtyIds(new Set(allOriginalSpecialtyIds));
    } else {
      setSelectedSpecialtyIds(new Set());
    }
  };

  const handleSelectSpecialty = (specialtyId, event) => {
    setSelectedSpecialtyIds((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (event.target.checked) {
        newSelected.add(specialtyId);
      } else {
        newSelected.delete(specialtyId);
      }
      return newSelected;
    });
  };

  const selectAllCheckboxRef = useMemo(() => {
    const ref = (element) => {
      if (element) {
        element.indeterminate =
          selectedSpecialtyIds.size > 0 && !areAllSpecialtiesSelected;
      }
    };
    return ref;
  }, [selectedSpecialtyIds, areAllSpecialtiesSelected]);

  return (
    <>
      {isLoading ? (
        <div className="d-flex flex-column gap-2 modal-content-child px-2">
          <div className="d-flex flex-column">
            <RectangleSkeleton width="100%" height="5dvh" />
          </div>
          {[...Array(20)].map((_, index) => (
            <div
              className="d-flex flex-row align-items-center justify-content-between w-100"
              key={index}
            >
              <div className="d-flex flex-column gap-1">
                <RectangleSkeleton width="50%" height="1dvh" />
                <RectangleSkeleton width="20%" height="1dvh" />
              </div>
              <div>
                <RectangleSkeleton width="20px" height="20px" />
              </div>
            </div>
          ))}
        </div>
      ) : preferenceError ? (
        <NotFoundError
          title={translateServer(preferenceError?.response?.data?.errors?.title)}
          description={translateServer(preferenceError?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <>
          <div className="d-flex flex-row align-items-center justify-content-end">
            <div className="d-flex align-items-center gap-2">
              <span className="font-size-sm"><T>Select All</T></span>
              <div>
                <input
                  type="checkbox"
                  className={`${
                    darkMode ? "dark-bg-light dark-mode-border" : null
                  } form-check-input`}
                  checked={areAllSpecialtiesSelected}
                  onChange={handleSelectAll}
                  ref={selectAllCheckboxRef}
                />
              </div>
            </div>
          </div>
          <div className="my-2">
            <input
              type="search"
              className={`${
                darkMode ? "dark-mode-input" : "null"
              } w-100 form-control font-size-sm`}
              placeholder={tr("Search Specialty")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="modal-content-child">
            <div className="d-flex flex-column gap-2">
              {filteredSpecialties.length === 0 && !isFetching ? (
                <div className="text-center mt-4">
                  {debouncedSearchTerm
                    ? tr("No matching specialties found.")
                    : tr("No specialties available.")}
                </div>
              ) : (
                filteredSpecialties.map((item) => (
                  <div
                    className="d-flex flex-row w-100 align-items-center justify-content-between"
                    key={item.id}
                  >
                    <div className="d-flex flex-column">
                      <span className="font-size-sm fw-semibold">
                        {item.specialty_name}
                      </span>
                      <span className="font-size-sm fw-light">
                        {item.level_name}
                      </span>
                    </div>
                    <div>
                      <input
                        type="checkbox"
                        className={`${
                          darkMode ? "dark-bg-light dark-mode-border" : null
                        } form-check-input`}
                        checked={selectedSpecialtyIds.has(item.id)}
                        onChange={(e) => handleSelectSpecialty(item.id, e)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <Button
            block
            className="mt-4"
            onClick={() => {
              const formattedData = Array.from(selectedSpecialtyIds).map(
                (preferenceId) => ({
                  preference_id: preferenceId,
                  teacher_id: teacherId,
                })
              );

              clearFormError();
              removePreference(formattedData, { onError: handleServerError });
            }}
            disabled={selectedSpecialtyIds.size === 0}
            loading={isPending}
          >
            <T>Remove Preferences</T>
          </Button>
        </>
      )}
    </>
  );
}

function AddedPreferences({ teacherId }) {
  const {
    data: specialtiesData,
    isLoading,
    error: preferenceError,
  } = useGetTeacherSpecialtyPreference(teacherId);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const allSpecialties = useMemo(() => {
    return specialtiesData?.data || [];
  }, [specialtiesData]);

  const filteredSpecialties = useMemo(() => {
    if (!debouncedSearchTerm) {
      return allSpecialties;
    }

    const lowercasedSearchTerm = debouncedSearchTerm.toLowerCase();

    return allSpecialties.filter(
      (specialty) =>
        specialty.specialty_name.toLowerCase().includes(lowercasedSearchTerm) ||
        specialty.level_name.toLowerCase().includes(lowercasedSearchTerm)
    );
  }, [allSpecialties, debouncedSearchTerm]);

  return (
    <>
      {isLoading ? (
        <div className="d-flex flex-column gap-2 modal-content-child px-2">
          <div className="d-flex flex-column">
            <RectangleSkeleton width="100%" height="5dvh" />
          </div>
          {[...Array(20)].map((_, index) => (
            <div
              className="d-flex flex-row align-items-center justify-content-between w-100"
              key={index}
            >
              <div className="d-flex flex-column gap-1">
                <RectangleSkeleton width="50%" height="1dvh" />
                <RectangleSkeleton width="20%" height="1dvh" />
              </div>
            </div>
          ))}
        </div>
      ) : preferenceError ? (
        <NotFoundError
          title={translateServer(preferenceError?.response?.data?.errors?.title)}
          description={translateServer(preferenceError?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <>
          <div className="my-2">
            <input
              type="search"
              className={`${
                darkMode ? "dark-mode-input" : "null"
              } w-100 form-control font-size-sm`}
              placeholder={tr("Search Specialty")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="modal-content-child">
            {filteredSpecialties.length === 0 ? (
              <div className="text-center mt-4">
                {debouncedSearchTerm
                  ? tr("No matching added specialties found.")
                  : tr("No specialties added yet.")}
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {filteredSpecialties.map((item) => (
                  <div
                    className="d-flex flex-row w-100 align-items-center justify-content-between"
                    key={item.id}
                  >
                    <div className="d-flex flex-column">
                      <span className="font-size-sm fw-semibold">
                        {item.specialty_name}
                      </span>
                      <span className="font-size-sm fw-light">
                        {item.level_name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
