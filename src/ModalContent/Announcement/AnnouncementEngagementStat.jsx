import { Icon } from "@iconify/react";
import BarChart from "../../components/chartcomponents/barChart";
import DoughnutChart from "../../components/chartcomponents/DoughnutChart";
import { useState } from "react";
import { useGetAnnouncementEngagementStats } from "../../hooks/announcement/useGetAnnouncementEngagementStats";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetAnnouncementReadUnreadList } from "../../hooks/announcement/useGetAnnouncementReadUnreadList";
import { formatISODate } from "../../utils/functions";
import { useSelector } from "react-redux";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function AnnouncementEngagementStats({ handleClose, rowData }) {
  const { id: announcementId } = rowData;
  const [tab, setTab] = useState("overview");
   const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
        <span><T>Announcement Engagement Stats</T></span>
        <span
          className="m-0"
          onClick={() => {
            handleClose();
          }}
        >
          <Icon icon="charm:cross" width="22" height="22" />
        </span>
      </div>
      <div className={`d-flex flex-row ${darkMode ? 'dark-bg-light' : 'primary-background-50'} rounded-2 w-100 p-1 gap-2`}>
        <button
          className={`border-none rounded-2 
           ${
             tab == "overview"
               ? "primary-background-300 text-white transition-all"
               : "transparent-bg color-primary transition-all"
           }
           w-50 p-2 font-size-sm`}
          onClick={() => setTab("overview")}
        >
          <T>Engagement Overview</T>
        </button>
        <button
          className={`border-none rounded-2 
           ${
             tab == "viewstatus"
               ? "primary-background-300 text-white transition-all"
               : "transparent-bg color-primary transition-all"
           }
           w-50 p-2 font-size-sm`}
          onClick={() => setTab("viewstatus")}
        >
          <T>Read/Unread List</T>
        </button>
      </div>
      {tab == "viewstatus" ? (
        <ViewersSummary announcementId={announcementId} />
      ) : (
        <Overview announcementId={announcementId} />
      )}
    </>
  );
}
export default AnnouncementEngagementStats;

function Overview({ announcementId }) {
  const {
    data: stats,
    isLoading,
    error,
  } = useGetAnnouncementEngagementStats(announcementId);
     const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <>
      {isLoading ? (
        <div className="d-flex flex-column gap-2 w-100 mt-3">
          <RectangleSkeleton width="100%" height="15dvh" speed={0.5} />
          <div className="d-flex flex-row align-items-center gap-2">
            <div className="w-50">
              <RectangleSkeleton width="100%" height="25dvh" speed={0.5} />
            </div>
            <div className="w-50">
              <RectangleSkeleton width="100%" height="25dvh" speed={0.5} />
            </div>
          </div>
        </div>
      ) : error ? (
        <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title)}
          description={translateServer(error?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <div className="container">
          <div className="d-flex flex-column gap-3 pt-2">
            <div className="d-flex flex-row align-items-center font-size-sm">
              <span><T>Engagement Overview</T></span>
            </div>
            <div className="d-flex flex-row gap-2">
              <div className="col">
                <div
                  className="card rounded-3 p-2 border-none font-size-sm d-flex flex-column gap-4 w-100"
                  style={{
                    background: "#eee6ff",
                    color: "#390570",
                  }}
                >
                  <span><T>Total Teachers</T></span>
                  <span className="font-size-lg fw-semibold">{stats.data.total_teacher}</span>
                </div>
              </div>
              <div className="col">
                <div
                  className="card rounded-3 p-2 border-none font-size-sm d-flex flex-column gap-4 w-100"
                  style={{
                    background: "#d7f1f6",
                    color: "#122c3a",
                  }}
                >
                  <span><T>Total Students</T></span>
                  <span className="font-size-lg fw-semibold">{stats.data.total_student}</span>
                </div>
              </div>
              <div className="col">
                <div
                  className="card rounded-3 p-2 border-none font-size-sm d-flex flex-column gap-4 w-100"
                  style={{
                    background: "#f0eef9",
                    color: "#342550",
                  }}
                >
                  <span><T>Total Admin</T></span>
                  <span className="font-size-lg fw-semibold">{stats.data.total_school_admin}</span>
                </div>
              </div>
            </div>
            <div className="d-flex flex-row gap-2">
              <div className="col-6">
                <div
                  className={`${darkMode ? 'dark-bg dark-mode-text dark-mode-border' : "white-bg border"} card rounded-4  p-2 d-flex flex-column gap-2`}
                  style={{ height: "33dvh" }}
                >
                  <div className="d-flex flex-column">
                    <span className="font-size-xs"><T>Total Reciepients</T></span>
                    <span className="fw-bold font-size-lg">{stats.data.total_reciepient}</span>
                  </div>
                  <BarChart
                    config={{
                      backgroundColor: "#ffe4d5",
                      borderColor: "#fd9d74",
                      labels: ["school Admins", "Teachers", "Students"],
                      data: [stats.data.total_school_admin, stats.data.total_teacher, stats.data.total_student],
                    }}
                  />
                </div>
              </div>
              <div className="col">
                <div
                  className={`${darkMode ? 'dark-bg dark-mode-text dark-mode-border' : "white-bg border"} card rounded-4  p-2 d-flex flex-column gap-2`}
                  style={{ height: "33dvh" }}
                >
                  <div className="d-flex flex-column">
                    <span className="fw-bold font-size-sm"><T>Read/Unread</T></span>
                    <span className="gainsboro-color font-size-sm fw-light">
                      <T>The chart below shows the distribution of read and unread
                      announcements.</T>
                    </span>
                  </div>
                  <DoughnutChart
                    compData={[stats.data.total_seen, stats.data.total_unseen]}
                    labels={["read", "unread"]}
                    label={tr("Read/Unread")}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ViewersSummary({ announcementId }) {
  const { data:engagement, isLoading, error } = useGetAnnouncementReadUnreadList(announcementId);

  return (
    <>
      {
        isLoading ? (
           <div className="d-flex flex-column gap-2 pt-2">
              <RectangleSkeleton width="100%" height="10dvh" speed={0.5} />
              <RectangleSkeleton width="100%" height="10dvh" speed={0.5} />
              <RectangleSkeleton width="100%" height="10dvh" speed={0.5} />
              <RectangleSkeleton width="100%" height="10dvh" speed={0.5} />
           </div>
        ) : error ?  (
           <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title)}
          description={translateServer(error?.response?.data?.errors?.description)}
        ></NotFoundError>
        ) : (
           <div className="modal-content-container">
            <div className="d-flex flex-column gap-2 p-2">
        {
           engagement.data.student_announcement.length > 0 && (
             <div className="d-flex flex-column gap-2">
          <span className="font-size-sm gainsboro-color"><T>Student Reciepients</T></span>
           {
             engagement?.data?.student_announcement.map((items) => (
               <div className="d-flex flex-column gap-1">
            <div className="d-flex flex-row align-items-center w-100 justify-content-between">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold">{items.student.name}</span>
                <span className="font-size-sm">seen at { items?.seen_at ? formatISODate(items?.seen_at ) : 'N/A'}</span>
              </div>
              <div>
                <div className={`d-flex flex-row align-items-center gap-1 ${items?.seen_at ? 'color-green' : 'gainsboro-color'}`}>
                  <span>
                    <Icon icon="line-md:check-all" className="font-size-sm" />
                  </span>
                  <span className="font-size-sm">{items?.status}</span>
                </div>
              </div>
            </div>
            <hr />
          </div>
             ))
           }
        </div>
           )
        }
        {
          engagement.data.teacher_announcement.length > 0 && (
              <div className="d-flex flex-column gap-2">
          <span className="font-size-sm gainsboro-color"><T>Teacher Reciepients</T></span>
           {
             engagement?.data?.teacher_announcement.map((items) => (
               <div className="d-flex flex-column gap-1">
            <div className="d-flex flex-row align-items-center w-100 justify-content-between">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold">{items.teacher.name}</span>
                <span className="font-size-sm">seen at { items?.seen_at ? formatISODate(items?.seen_at ) : 'N/A'}</span>
              </div>
              <div>
                <div className={`d-flex flex-row align-items-center gap-1 ${items?.seen_at ? 'color-green' : 'gainsboro-color'}`}>
                  <span>
                    <Icon icon="line-md:check-all" className="font-size-sm" />
                  </span>
                  <span className="font-size-sm">{items?.status}</span>
                </div>
              </div>
            </div>
            <hr />
          </div>
             ))
           }
        </div>
          )
        }
        {
          engagement.data.school_admin_announcement.length > 0 && (
              <div className="d-flex flex-column gap-2">
          <span className="font-size-sm gainsboro-color"><T>School Reciepients</T></span>
           {
             engagement?.data?.school_admin_announcement.map((items) => (
               <div className="d-flex flex-column gap-1">
            <div className="d-flex flex-row align-items-center w-100 justify-content-between">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold">{items.school_admin.name}</span>
                <span className="font-size-sm">seen at { items?.seen_at ? formatISODate(items?.seen_at ) : 'N/A'}</span>
              </div>
              <div>
                <div className={`d-flex flex-row align-items-center gap-1 ${items?.seen_at ? 'color-green' : 'gainsboro-color'}`}>
                  <span>
                    <Icon icon="line-md:check-all" className="font-size-sm" />
                  </span>
                  <span className="font-size-sm">{items?.status}</span>
                </div>
              </div>
            </div>
            <hr />
          </div>
             ))
           }
        </div>
          )
        }
      </div>
           </div>
        )
      }
    </>
  );
}
