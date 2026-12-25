import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import useDesktopUpdate from "../../hooks/desktopUpdate/useDesktopUpdate";
import useLocaleFormat from "../../i18n/useLocaleFormat";
import Button from "../Buttons/Button";
import { SettingsSection, useSettingsTone } from "../Settings/SettingsSection";
import ReleaseNotes from "./ReleaseNotes";
import RestartButton from "./RestartButton";
import UpdateProgress from "./UpdateProgress";

function statusText(snapshot, t) {
  const version = snapshot.update?.version;
  switch (snapshot.phase) {
    case "checking":
      return t("updates.checking");
    case "available":
      return t("updates.available", { version });
    case "downloading":
      return t("updates.downloading", { version });
    case "ready":
      return t("updates.ready", { version });
    case "installing":
      return t("updates.installing");
    case "upToDate":
      return t("updates.upToDate");
    default:
      return snapshot.failure ? t("updates.checkFailed") : t("updates.idle");
  }
}

/** "Updates" card of the general settings: status, manual check, restart. */
export default function UpdateSettings() {
  const { t } = useTranslation("settings");
  const { date, clock } = useLocaleFormat();
  const tone = useSettingsTone();
  const { snapshot, check } = useDesktopUpdate();
  if (!snapshot) return null;

  const { supported, phase, update, failure, lastCheckedAt } = snapshot;
  const lastChecked =
    lastCheckedAt &&
    t("updates.lastChecked", {
      date: date(lastCheckedAt, { day: "numeric", month: "long" }),
      time: clock(lastCheckedAt),
    });
  const detail = !supported
    ? t("updates.unsupportedHint")
    : failure
      ? t(`updates.failures.${failure}`)
      : phase === "ready"
        ? t("updates.readyHint")
        : lastChecked || t("updates.automaticHint");
  const published = update?.publishedAt && new Date(update.publishedAt);

  return (
    <SettingsSection title={t("updates.title")}>
      <div className="d-flex flex-column gap-3 px-3 py-2">
        <div className="d-flex align-items-center flex-wrap gap-3">
          <span className={`profile-row__icon d-grid place-items-center rounded-circle flex-shrink-0 ${tone.iconWrap}`}>
            <RefreshCw size={16} strokeWidth={1.75} className={phase === "checking" ? "network-toast-spin" : ""} />
          </span>
          <span className="d-flex flex-column flex-grow-1 gap-1" style={{ minWidth: "12rem", flexBasis: 0 }} role="status">
            <span className="fw-medium lh-tight">{supported ? statusText(snapshot, t) : t("updates.unsupported")}</span>
            <span className="text-iron-500 font-size-xs">{detail}</span>
          </span>
          {snapshot.channel === "beta" && (
            <span className="font-size-xs fw-semibold rounded-pill px-2 py-1 bg-primary-100 text-primary-600">
              {t("updates.betaChannel")}
            </span>
          )}
          {phase === "ready" || phase === "installing" ? (
            <RestartButton />
          ) : (
            supported && (
              <Button
                size="sm"
                variant="outline"
                onClick={check}
                loading={phase === "checking"}
                disabled={phase === "downloading"}
              >
                {failure || phase === "available" ? t("updates.retry") : t("updates.check")}
              </Button>
            )
          )}
        </div>
        {phase === "downloading" && <UpdateProgress snapshot={snapshot} />}
        {update?.notes && (
          <div className="d-flex flex-column gap-1">
            <span className="font-size-xs fw-semibold">
              {t("updates.notesFor", { version: update.version })}
              {published && !Number.isNaN(published.getTime()) && (
                <span className="fw-normal text-iron-500">
                  {" · "}
                  {date(published, { day: "numeric", month: "long", year: "numeric" })}
                </span>
              )}
            </span>
            <ReleaseNotes notes={update.notes} maxHeight="14rem" />
          </div>
        )}
      </div>
    </SettingsSection>
  );
}
