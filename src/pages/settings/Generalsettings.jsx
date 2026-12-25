import { getVersion } from "@tauri-apps/api/app";
import { AppWindow, Banknote, CalendarDays, Check, Clock, Globe2, Languages, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import UpdateSettings from "../../components/DesktopUpdate/UpdateSettings";
import { SettingsRow, SettingsSection, useSettingsTone } from "../../components/Settings/SettingsSection";
import useNow from "../../hooks/ui/useNow";
import { LANGUAGES } from "../../i18n/languages";
import useLocaleFormat from "../../i18n/useLocaleFormat";
import { setLanguage, setTimeFormat } from "../../Slices/Asynslices/LanguageSlice";

const TIME_FORMATS = ["auto", "h12", "h24"];

function useAppVersion() {
  const [version, setVersion] = useState(null);
  useEffect(() => {
    let active = true;
    getVersion()
      .then((value) => active && setVersion(value))
      .catch(() => active && setVersion(null));
    return () => {
      active = false;
    };
  }, []);
  return version;
}

function LanguageTile({ language, selected, onSelect, darkMode }) {
  const { t } = useTranslation("settings");
  const border = selected ? "var(--primary-color-500)" : darkMode ? "var(--iron-800)" : "var(--iron-200)";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      lang={language.code}
      onClick={() => onSelect(language.code)}
      className="d-flex align-items-center gap-3 p-3 rounded-4 text-start bg-transparent"
      style={{
        border: `1.5px solid ${border}`,
        boxShadow: selected ? "0 0 0 4px rgb(14 167 233 / 14%)" : "none",
        transition: "border-color 160ms ease, box-shadow 160ms ease",
        color: "inherit",
      }}
    >
      <span
        className={`d-grid place-items-center rounded-3 flex-shrink-0 fw-bold text-uppercase ${
          selected ? "bg-primary-500 text-white" : darkMode ? "bg-iron-900 text-iron-300" : "bg-iron-100 text-iron-600"
        }`}
        style={{ width: 44, height: 44, fontSize: "0.85rem", letterSpacing: "0.04em" }}
      >
        {language.code}
      </span>
      <span className="d-flex flex-column flex-grow-1 gap-1 overflow-hidden">
        <span className="fw-semibold font-size-sm lh-tight">{language.nativeLabel}</span>
        <span className="text-iron-500 font-size-xs text-truncate">“{language.greeting}”</span>
      </span>
      {selected ? (
        <span className="d-flex align-items-center gap-1 rounded-pill px-2 py-1 font-size-xs fw-semibold bg-primary-500 text-white flex-shrink-0">
          <Check size={12} strokeWidth={3} />
          {t("general.currentLanguage")}
        </span>
      ) : (
        <span
          className="rounded-circle flex-shrink-0"
          style={{ width: 20, height: 20, border: `1.5px solid ${darkMode ? "var(--iron-700)" : "var(--iron-300)"}` }}
        />
      )}
    </button>
  );
}

function SegmentedControl({ options, value, onChange, label, darkMode }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`d-inline-flex p-1 rounded-pill gap-1 ${darkMode ? "bg-iron-900" : "bg-iron-100"}`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={`rounded-pill px-3 py-1 font-size-xs fw-medium border-0 ${
              active ? (darkMode ? "bg-iron-700 text-white" : "bg-white") : "bg-transparent text-iron-500"
            }`}
            style={{
              boxShadow: active ? "0 1px 3px rgb(0 0 0 / 12%)" : "none",
              transition: "background-color 160ms ease, color 160ms ease",
              color: active && !darkMode ? "inherit" : undefined,
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function PreviewTile({ icon: Icon, label, value }) {
  const tone = useSettingsTone();
  return (
    <div className="d-flex align-items-center gap-3 flex-grow-1 px-3 py-2" style={{ minWidth: "13rem" }}>
      <span className={`profile-row__icon d-grid place-items-center rounded-circle flex-shrink-0 ${tone.iconWrap}`}>
        <Icon size={16} strokeWidth={1.75} />
      </span>
      <span className="d-flex flex-column gap-1 overflow-hidden">
        <span className="text-iron-500 font-size-xs lh-none">{label}</span>
        <span className="fw-medium text-truncate lh-tight">{value.charAt(0).toUpperCase() + value.slice(1)}</span>
      </span>
    </div>
  );
}

function HeroCard({ version, schoolName }) {
  const { t } = useTranslation("settings");
  const tone = useSettingsTone();
  return (
    <div
      className={`border rounded-4 p-3 d-flex align-items-center gap-3 ${tone.card}`}
      style={{
        background: tone.darkMode
          ? "linear-gradient(135deg, rgb(14 167 233 / 18%), rgb(14 167 233 / 2%))"
          : "linear-gradient(135deg, rgb(224 242 254 / 85%), rgb(255 255 255 / 60%))",
      }}
    >
      <span
        className="d-grid place-items-center rounded-4 flex-shrink-0"
        style={{
          width: 52,
          height: 52,
          background: tone.darkMode ? "#0b0b0c" : "#ffffff",
          boxShadow: "0 0 0 6px rgb(14 167 233 / 12%)",
        }}
      >
        <img src="/logo/logo-transparent.png" alt="" style={{ width: 30, height: 30 }} />
      </span>
      <div className="d-flex flex-column flex-grow-1 gap-1 overflow-hidden">
        <span className="fw-semibold lh-tight">{t("general.heroTitle")}</span>
        <span className="text-iron-500 font-size-xs text-truncate">
          {schoolName ? t("general.heroSubtitle", { school: schoolName }) : t("general.heroSubtitleFallback")}
        </span>
      </div>
      {version && (
        <span
          className={`font-size-xs fw-semibold rounded-pill px-2 py-1 flex-shrink-0 ${
            tone.darkMode ? "bg-iron-900 text-iron-300" : "bg-white text-iron-600"
          }`}
        >
          {t("general.version", { version })}
        </span>
      )}
    </div>
  );
}

function Generalsettings() {
  const { t } = useTranslation("settings");
  const dispatch = useDispatch();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const school = useSelector((state) => state.auth.user?.schoolDetails?.school);
  const { language, timeFormat, date, clock } = useLocaleFormat();
  const now = useNow(30000);
  const version = useAppVersion();

  const timeOptions = TIME_FORMATS.map((value) => ({ value, label: t(`general.timeFormats.${value}`) }));

  return (
    <div
      className="scroll-bar-sm over-flow-x-hidden over-flow-y-auto height-auto d-flex flex-column pe-1"
      style={{ maxHeight: "84dvh" }}
    >
      <div className="setting-container d-flex flex-column gap-4 px-2 pb-3 font-size-sm">
        <HeroCard version={version} schoolName={school?.name} />

        <UpdateSettings />

        <SettingsSection title={t("general.languageTitle")} padded>
          <div className="d-flex flex-column gap-2">
            <div
              role="radiogroup"
              aria-label={t("general.languageTitle")}
              className="d-grid gap-2"
              style={{ gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))" }}
            >
              {LANGUAGES.map((item) => (
                <LanguageTile
                  key={item.code}
                  language={item}
                  selected={language === item.code}
                  darkMode={darkMode}
                  onSelect={(code) => dispatch(setLanguage(code))}
                />
              ))}
            </div>
            <span className="d-flex align-items-center gap-1 text-iron-500 font-size-xs px-1">
              <Languages size={13} strokeWidth={1.75} />
              {t("general.languageHint")}
            </span>
          </div>
        </SettingsSection>

        <SettingsSection title={t("general.formatsTitle")}>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2" style={{ minHeight: "3.75rem" }}>
            <span className="d-flex flex-column gap-1">
              <span className="fw-medium lh-tight">{t("general.timeFormat")}</span>
              <span className="text-iron-500 font-size-xs">{t("general.timeFormatHint")}</span>
            </span>
            <SegmentedControl
              options={timeOptions}
              value={timeFormat}
              label={t("general.timeFormat")}
              darkMode={darkMode}
              onChange={(value) => dispatch(setTimeFormat(value))}
            />
          </div>
          <div
            className="d-flex flex-wrap mx-2 mb-2 rounded-3"
            style={{ background: darkMode ? "rgb(255 255 255 / 3%)" : "var(--iron-50)" }}
          >
            <PreviewTile icon={CalendarDays} label={t("general.datePreview")} value={date(now)} />
            <PreviewTile icon={Clock} label={t("general.timePreview")} value={clock(now)} />
          </div>
        </SettingsSection>

        <SettingsSection title={t("general.regionTitle")} divided>
          <SettingsRow
            readOnly
            icon={Globe2}
            label={t("general.country")}
            value={school?.country?.country}
            emptyText={t("notSet", { ns: "common" })}
          />
          <SettingsRow
            readOnly
            plain
            icon={Banknote}
            label={t("general.currency")}
            value={school?.country?.currency}
            emptyText={t("notSet", { ns: "common" })}
          />
        </SettingsSection>

        <SettingsSection title={t("general.applicationTitle")} divided>
          <SettingsRow readOnly plain icon={AppWindow} label={t("general.appName")} value={t("general.appNameValue")} />
          <SettingsRow
            readOnly
            plain
            icon={Tag}
            label={t("general.appVersion")}
            value={version}
            emptyText={t("general.unknownVersion")}
          />
        </SettingsSection>
      </div>
    </div>
  );
}

export default Generalsettings;
