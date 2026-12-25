import React, { Suspense } from "react";
import { Route } from "react-router-dom";
import ResitTimetableLayout from "../../layouts/ResitTimetableLayout";
const ResitCandidate = React.lazy(
  () => import("../../pages/Resit/ResitCandidate"),
);
const ResitExam = React.lazy(() => import("../../pages/Resit/ResitExam"));
const ResitTimetable = React.lazy(
  () => import("../../pages/Resit/ResitTimetable"),
);
const StudentResit = React.lazy(() => import("../../pages/Resit/StudentResit"));
const ResitInvigilator = React.lazy(
  () => import("../../pages/Resit/ResitInvigilator"),
);
const ResitResult = React.lazy(() => import("../../pages/Resit/ResitResult"));
const ResitJointCourseTimetable = React.lazy(() => import("../../pages/Resit/ResitJointCourseTimetable"));
const ResitCandidateOrder = React.lazy(() => import("../../pages/Resit/ResitCandidateOrder"));
const ResitRoutes = [
  <Route
    key="ResitCandidate"
    path="/resit-candidate"
    element={
      <Suspense>
        <ResitCandidate />
      </Suspense>
    }
  />,
  <Route
    key={"ResitExam"}
    path="/resit-exams"
    element={
      <Suspense>
        <ResitExam />
      </Suspense>
    }
  />,
  <Route
    key={"resit-result"}
    path="/resit-result"
    element={
      <Suspense>
        <ResitResult />
      </Suspense>
    }
  />,
  <Route
    key={"resit-invigilator"}
    path="/resit-invigilator"
    element={
      <Suspense>
        <ResitInvigilator />
      </Suspense>
    }
  />,
  <Route key="resitTimetableLayout" element={<ResitTimetableLayout />}>
    <Route
      key="ResitTimetable"
      path="/resit-timetable"
      element={
        <Suspense>
          <ResitTimetable />
        </Suspense>
      }
    />
    <Route
      key="ResitJointCourseTimetable"
      path="/resit/joint-course-timetable"
      element={
        <Suspense>
          <ResitJointCourseTimetable />
        </Suspense>
      }
    />
    <Route
      key="ResitCandidateOrder"
      path="/resit-timetable/candidate-order"
      element={
        <Suspense>
          <ResitCandidateOrder />
        </Suspense>
      }
    />
  </Route>,
  <Route
    key="StudentResit"
    path="/student-resit"
    element={
      <Suspense>
        <StudentResit />
      </Suspense>
    }
  />,
];

export default ResitRoutes;
