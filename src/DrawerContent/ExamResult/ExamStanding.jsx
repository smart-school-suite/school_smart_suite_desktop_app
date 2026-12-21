import { SearchX } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { NotFoundError } from "../../components/errors/Error";
import EmptyState from "../../components/errors/EmptyState";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { assetUrl } from "../../utils/assets";
import { ExamResultHeader } from "./ExamPublicationDetails";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetExamStanding } from "../../hooks/examResult/useGetExamStanding";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
const GRID_COLUMNS = "2.5fr 1fr 1fr 1fr 1fr";

function ExamStanding({ drawerData, handleClose }) {
  const { id: examId } = drawerData;
  const { data: standings, isLoading, error } = useGetExamStanding(examId);

  // Client-side search state & debouncing
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim().toLowerCase());
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  const rawList = standings?.data || [];

  const filteredStandings = useMemo(() => {
    if (!debouncedSearchTerm) return rawList;

    return rawList.filter((s) => {
      const name = s?.student?.name?.toLowerCase() || "";
      const firstName = s?.student?.first_name?.toLowerCase() || "";
      const lastName = s?.student?.last_name?.toLowerCase() || "";
      const username = s?.student?.username?.toLowerCase() || "";

      return (
        name.includes(debouncedSearchTerm) ||
        firstName.includes(debouncedSearchTerm) ||
        lastName.includes(debouncedSearchTerm) ||
        username.includes(debouncedSearchTerm)
      );
    });
  }, [rawList, debouncedSearchTerm]);

  return (
    <>
      <div className="p-2 d-flex flex-column gap-3 font-size-sm">
        <ExamResultHeader exam={drawerData} />

        {/* Updated SearchInput handler to accept string directly */}
        <SearchInput
          placeholder={tr("Search candidates")}
          value={searchTerm}
          onChange={(val) => setSearchTerm(val ?? "")}
          hotkey="Ctrl+K"
        />

        {/* Table Header */}
        <div
          className="w-100 d-grid align-items-center py-2 px-2 text-iron-500 font-size-xs border rounded-2 bg-iron-50"
          style={{ gridTemplateColumns: GRID_COLUMNS, gap: "0.5rem" }}
        >
          <span className="fw-medium"><T>Student</T></span>
          <span className="fw-medium text-center"><T>Position</T></span>
          <span className="fw-medium text-center"><T>GPA</T></span>
          <span className="fw-medium text-center"><T>Average Score</T></span>
          <span className="fw-medium text-center"><T>Total Credit</T></span>
        </div>
      </div>

      <div className="drawer-content font-size-sm" style={{ paddingBottom: "4rem" }}>
        <div className="d-flex flex-column">
          {isLoading ? (
            <div className="d-flex flex-column gap-1 px-2">
              {[...Array(10)].map((_, index) => (
                <div className="d-flex flex-row align-items-center gap-2" key={index}>
                  {[...Array(4)].map((_, indx) => (
                    <Fragment key={indx}>
                      <RectangleSkeleton
                        width="25%"
                        height="2dvh"
                        speed={0.5}
                        key={index}
                      />
                    </Fragment>
                  ))}
                </div>
              ))}
            </div>
          ) : error ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title)}
              description={translateServer(error?.response?.data?.errors?.description)}
            />
          ) : filteredStandings.length > 0 ? (
            /* Standings List */
            <div className="d-flex flex-column gap-2 px-2 mt-2">
              {filteredStandings.map((s) => (
                <Fragment key={s?.candidate_id}>
                  <div
                    className="d-grid align-items-center"
                    style={{ gridTemplateColumns: GRID_COLUMNS, gap: "0.5rem" }}
                  >
                    {/* Student Column */}
                    <div className="d-flex flex-row align-items-center gap-2 min-w-0">
                      <ProfileAvatar
                        src={[assetUrl(s.student?.profile_picture), s.student?.profile_picture_url]}
                        initials={getInitials(s.student?.first_name, s.student?.last_name, s.student?.name)}
                        size="2.25rem"
                        alt=""
                      />
                      <div className="d-flex flex-column text-truncate">
                        <span
                          className="fw-medium text-truncate"
                          title={s.student?.name}
                        >
                          {s.student?.name}
                        </span>
                        <div className="d-flex flex-row align-items-center gap-2 text-iron-400">
                          <span className="text-truncate">
                            @{s.student?.username}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Columns */}
                    <span className="text-center text-truncate">
                      {s?.position ?? "-"}
                    </span>
                    <span className="text-center text-truncate">
                      {s?.gpa ?? "-"}
                    </span>
                    <span className="text-center text-truncate">
                      {s?.average_score ?? "-"}
                    </span>
                    <span className="text-center text-truncate">
                      {s?.total_credits ?? "-"}
                    </span>
                  </div>

                  <HorizontalDashedLine
                    dashed={false}
                    color="var(--bs-border-color)"
                    thickness={0.4}
                  />
                </Fragment>
              ))}
            </div>
          ) : (
            /* Empty State / Fallbacks */
            debouncedSearchTerm ? (
              <EmptyState
                mascot="notFound"
                height="16rem"
                mascotHeight="5rem"
                title={tr("No matching candidates")}
                description={tr("Try a full name or username.")}
                actions={
                  <Button
                    variant="secondary"
                    icon={SearchX}
                    onClick={() => {
                      setSearchTerm("");
                      setDebouncedSearchTerm("");
                    }}
                  >
                    <T>Clear search</T>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                mascot="empty"
                height="18rem"
                mascotHeight="6rem"
                title={tr("No standings yet")}
                description={tr("Standings appear once candidates have exam scores.")}
              />
            )
          )}
        </div>
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="var(--bs-border-color)" thickness={0.5} />
          <div className="d-flex flex-row align-items-center p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ExamStanding;

