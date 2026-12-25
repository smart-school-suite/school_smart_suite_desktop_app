import { useTranslation } from "react-i18next";
import useLocaleFormat from "../../i18n/useLocaleFormat";
import { downloadPercent, megabytes } from "../../utils/desktopUpdate/updateNotice";

/** Progress bar with "12.4 of 50.8 MB". Moves without a number until the size is known. */
export default function UpdateProgress({ snapshot }) {
  const { t } = useTranslation("settings");
  const { locale } = useLocaleFormat();
  const percent = downloadPercent(snapshot);
  const known = percent !== null;
  return (
    <div className="d-flex flex-column gap-1">
      <div
        className="update-progress"
        role="progressbar"
        aria-label={t("updates.downloadProgress")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={known ? percent : undefined}
      >
        <div
          className={`update-progress__fill ${known ? "" : "update-progress__fill--unknown"}`}
          style={known ? { width: `${percent}%` } : undefined}
        />
      </div>
      <div className="d-flex justify-content-between text-iron-500 font-size-xs" style={{ fontVariantNumeric: "tabular-nums" }}>
        <span>
          {known
            ? t("updates.downloaded", {
                done: megabytes(snapshot.downloadedBytes, locale),
                total: megabytes(snapshot.totalBytes, locale),
              })
            : t("updates.connecting")}
        </span>
        {known && <span>{percent}%</span>}
      </div>
    </div>
  );
}
