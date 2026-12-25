import { ChevronDown, CircleCheck, Download, TriangleAlert, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { dismissUpdateNotice, setUpdateSnapshot } from "../../Slices/desktopUpdate/desktopUpdateSlice";
import useDesktopUpdate from "../../hooks/desktopUpdate/useDesktopUpdate";
import { watchUpdateState } from "../../services/desktopUpdate";
import { noticeStage } from "../../utils/desktopUpdate/updateNotice";
import Button from "../Buttons/Button";
import ReleaseNotes from "./ReleaseNotes";
import RestartButton from "./RestartButton";
import UpdateProgress from "./UpdateProgress";

const STAGES = {
  downloading: { icon: Download, title: "updates.noticeDownloading", tone: "text-primary-500" },
  failed: { icon: TriangleAlert, title: "updates.noticeFailed", tone: "text-red-500" },
  ready: { icon: CircleCheck, title: "updates.noticeReady", tone: "text-primary-500" },
  installing: { icon: CircleCheck, title: "updates.installing", tone: "text-primary-500" },
};

/**
 * A small card in the corner that follows an update from download to restart.
 * It never takes focus or blocks the page. Closing it hides that stage only,
 * so a closed "downloading" card still comes back once when it is ready.
 */
export default function UpdateNotice() {
  const { t } = useTranslation("settings");
  const dispatch = useDispatch();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const dismissedNotice = useSelector((state) => state.desktopUpdate.dismissedNotice);
  const { snapshot, check } = useDesktopUpdate();
  const [showNotes, setShowNotes] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stop;
    watchUpdateState((next) => {
      if (!stopped) dispatch(setUpdateSnapshot(next));
    })
      .then((unlisten) => {
        stop = unlisten;
        if (stopped) stop();
      })
      .catch(() => {});
    return () => {
      stopped = true;
      stop?.();
    };
  }, [dispatch]);

  // A background check while an update waits must not make the card blink.
  const lastStage = useRef(null);
  if (snapshot && snapshot.phase !== "checking") lastStage.current = noticeStage(snapshot);
  const stage = lastStage.current;

  const key = stage && `${snapshot.update?.version}:${stage}`;
  if (!stage || !snapshot.update || dismissedNotice === key) return null;

  const { icon: StageIcon, title, tone } = STAGES[stage];
  const { version, notes } = snapshot.update;

  return createPortal(
    <section
      className={`update-notice shadow-sm border ${darkMode ? "dark-bg-light dark-mode-border text-white" : "bg-white"}`}
      role="status"
      aria-label={t("updates.title")}
    >
      <div className="d-flex align-items-start gap-2">
        <StageIcon size={18} strokeWidth={1.75} className={`flex-shrink-0 mt-1 ${tone}`} aria-hidden="true" />
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-semibold font-size-sm">{t(title)}</span>
          <span className="text-iron-500 font-size-xs">
            {t("updates.versions", { current: snapshot.currentVersion, next: version })}
          </span>
        </div>
        {stage !== "installing" && (
          <Button
            variant="ghost"
            size="sm"
            icon={X}
            className="flex-shrink-0"
            aria-label={t("updates.dismiss")}
            onClick={() => dispatch(dismissUpdateNotice(key))}
          />
        )}
      </div>

      {stage === "downloading" && <UpdateProgress snapshot={snapshot} />}
      {snapshot.failure && stage !== "downloading" && (
        <span className="text-iron-500 font-size-xs">{t(`updates.failures.${snapshot.failure}`)}</span>
      )}

      {notes && showNotes && <ReleaseNotes notes={notes} />}

      <div className="d-flex align-items-center justify-content-between gap-2">
        {notes ? (
          <Button
            variant="link"
            size="sm"
            iconRight={
              <ChevronDown
                size={14}
                aria-hidden="true"
                style={{ transform: showNotes ? "rotate(180deg)" : "none", transition: "transform 160ms ease" }}
              />
            }
            aria-expanded={showNotes}
            onClick={() => setShowNotes((open) => !open)}
          >
            {t("updates.whatsNew")}
          </Button>
        ) : (
          <span />
        )}
        {stage === "failed" && (
          <Button size="sm" variant="outline" onClick={check}>
            {t("updates.retry")}
          </Button>
        )}
        {(stage === "ready" || stage === "installing") && <RestartButton />}
      </div>
    </section>,
    document.body,
  );
}
