import { Bell, Check, Clock, Monitor, Moon, MoonStar, Sun, Sunrise, Sunset } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Switch from "../../components/FormComponents/InputComponents/Switch";
import { SettingsSection, useSettingsTone } from "../../components/Settings/SettingsSection";
import useNow from "../../hooks/ui/useNow";
import useLocaleFormat from "../../i18n/useLocaleFormat";
import useSystemDarkMode from "../../hooks/ui/useSystemDarkMode";
import {
  setNotifyOnAutoSwitch,
  setSyncWithTime,
  setThemeMode,
  setThemeSchedule,
} from "../../Slices/Asynslices/ThemeSlice";
import {
  SCHEDULE_PRESETS,
  formatDuration,
  isWithinSchedule,
  minutesOfDay,
  minutesUntilSwitch,
  scheduleDuration,
  toMinutes,
} from "../../utils/theme/themeSchedule";

const MODES = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
];

const PREVIEW_PALETTE = {
  light: { canvas: "#f4f5f7", panel: "#ffffff", line: "#dfe2e7", strong: "#c3c8d0", accent: "var(--primary-color-500, #0ea7e9)" },
  dark: { canvas: "#16181d", panel: "#22252c", line: "#30343c", strong: "#454a54", accent: "var(--primary-color-400, #38bdf8)" },
};

function PreviewWindow({ variant }) {
  const color = PREVIEW_PALETTE[variant];
  return (
    <div className="d-flex h-100 w-100" style={{ background: color.canvas, padding: "0.5rem", gap: "0.4rem" }}>
      <div className="d-flex flex-column rounded-2" style={{ width: "26%", background: color.panel, padding: "0.35rem", gap: "0.3rem" }}>
        <span className="rounded-pill" style={{ height: 5, width: "70%", background: color.accent }} />
        <span className="rounded-pill" style={{ height: 4, width: "90%", background: color.line }} />
        <span className="rounded-pill" style={{ height: 4, width: "60%", background: color.line }} />
        <span className="rounded-pill" style={{ height: 4, width: "80%", background: color.line }} />
      </div>
      <div className="d-flex flex-column flex-grow-1" style={{ gap: "0.35rem" }}>
        <span className="rounded-pill" style={{ height: 6, width: "45%", background: color.strong }} />
        <div className="d-flex" style={{ gap: "0.35rem" }}>
          <span className="rounded-2 flex-grow-1" style={{ height: 22, background: color.panel }} />
          <span className="rounded-2 flex-grow-1" style={{ height: 22, background: color.panel }} />
        </div>
        <span className="rounded-2 flex-grow-1" style={{ background: color.panel }} />
      </div>
    </div>
  );
}

function ThemePreview({ mode }) {
  if (mode === "system") {
    return (
      <div className="position-relative h-100 w-100">
        <PreviewWindow variant="light" />
        <div className="position-absolute top-0 bottom-0 end-0" style={{ left: "50%", overflow: "hidden" }}>
          <div className="h-100" style={{ width: "200%", marginLeft: "-100%" }}>
            <PreviewWindow variant="dark" />
          </div>
        </div>
      </div>
    );
  }
  return <PreviewWindow variant={mode} />;
}

function ModeTile({ mode, selected, onSelect, darkMode }) {
  const { t } = useTranslation("settings");
  const Icon = mode.icon;
  const border = selected ? "var(--primary-color-500, #0ea7e9)" : darkMode ? "var(--iron-800)" : "var(--iron-200)";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(mode.id)}
      className="d-flex flex-column gap-2 p-2 rounded-4 text-start bg-transparent position-relative"
      style={{
        border: `1.5px solid ${border}`,
        boxShadow: selected ? "0 0 0 4px rgb(14 167 233 / 14%)" : "none",
        cursor: "pointer",
        transition: "border-color 160ms ease, box-shadow 160ms ease",
        color: "inherit",
      }}
    >
      <div className="rounded-3 overflow-hidden w-100" style={{ aspectRatio: "16 / 10" }}>
        <ThemePreview mode={mode.id} />
      </div>
      <div className="d-flex align-items-center justify-content-between gap-2 px-1 pb-1">
        <div className="d-flex align-items-center gap-2">
          <Icon size={16} strokeWidth={1.75} className={selected ? "text-primary-600" : "text-iron-500"} />
          <div className="d-flex flex-column">
            <span className="fw-semibold font-size-sm lh-tight">{t(`display.modes.${mode.id}.label`)}</span>
            <span className="text-iron-500 font-size-xs">{t(`display.modes.${mode.id}.description`)}</span>
          </div>
        </div>
        <span
          className={`d-grid place-items-center rounded-circle flex-shrink-0 ${selected ? "bg-primary-500 text-white" : ""}`}
          style={{
            width: 20,
            height: 20,
            border: selected ? "none" : `1.5px solid ${darkMode ? "var(--iron-700)" : "var(--iron-300)"}`,
          }}
        >
          {selected && <Check size={12} strokeWidth={3} />}
        </span>
      </div>
    </button>
  );
}

function ToggleRow({ icon: Icon, label, description, checked, onChange, id }) {
  const tone = useSettingsTone();
  return (
    <label htmlFor={id} className="d-flex align-items-center gap-3 w-100 px-3 py-2 rounded-3 m-0" style={{ cursor: "pointer", minHeight: "3.75rem" }}>
      <span className={`profile-row__icon d-grid place-items-center rounded-circle flex-shrink-0 ${tone.iconWrap}`}>
        <Icon size={16} strokeWidth={1.75} />
      </span>
      <span className="d-flex flex-column flex-grow-1 gap-1">
        <span className="fw-medium font-size-sm lh-tight">{label}</span>
        <span className="text-iron-500 font-size-xs">{description}</span>
      </span>
      <Switch id={id} checked={checked} onChange={onChange} role="switch" aria-label={label} />
    </label>
  );
}

function TimeField({ id, label, icon: Icon, value, onChange, darkMode }) {
  return (
    <label htmlFor={id} className="d-flex flex-column gap-1 flex-grow-1 m-0" style={{ minWidth: "9rem" }}>
      <span className="d-flex align-items-center gap-1 text-iron-500 font-size-xs fw-medium">
        <Icon size={14} strokeWidth={1.75} />
        {label}
      </span>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className={`form-control font-size-sm p-2 rounded-3 ${darkMode ? "dark-mode-input" : ""}`}
        style={{ colorScheme: darkMode ? "dark" : "light" }}
      />
    </label>
  );
}

function ScheduleTimeline({ schedule, now, darkMode }) {
  const { t } = useTranslation("settings");
  const { time } = useLocaleFormat();
  const start = toMinutes(schedule.start) ?? 0;
  const end = toMinutes(schedule.end) ?? 0;
  const segments = start <= end ? [[start, end]] : [[start, 1440], [0, end]];
  const nowPercent = (minutesOfDay(now) / 1440) * 100;
  return (
    <div className="d-flex flex-column gap-1">
      <div
        className="position-relative rounded-pill overflow-hidden"
        style={{
          height: 14,
          background: darkMode ? "linear-gradient(90deg, #3a3423, #4a3f1c)" : "linear-gradient(90deg, #fff4d6, #ffe7a3)",
        }}
      >
        {segments.map(([from, to]) => (
          <span
            key={`${from}-${to}`}
            className="position-absolute top-0 bottom-0"
            style={{
              left: `${(from / 1440) * 100}%`,
              width: `${((to - from) / 1440) * 100}%`,
              background: "linear-gradient(90deg, #312e81, #1e1b4b)",
            }}
          />
        ))}
        <span
          className="position-absolute top-0 bottom-0"
          style={{
            left: `calc(${nowPercent}% - 1.5px)`,
            width: 3,
            background: "var(--primary-color-500, #0ea7e9)",
            boxShadow: "0 0 0 2px rgb(255 255 255 / 70%)",
          }}
          title={t("display.now")}
        />
      </div>
      <div className="d-flex justify-content-between text-iron-500" style={{ fontSize: "0.68rem" }}>
        {["00:00", "06:00", "12:00", "18:00", "00:00"].map((mark, index) => (
          <span key={index}>{time(mark)}</span>
        ))}
      </div>
    </div>
  );
}

function StatusCard({ theme, now, systemDark }) {
  const { t } = useTranslation("settings");
  const { time } = useLocaleFormat();
  const tone = useSettingsTone();
  const { darkMode, syncWithTime, schedule } = theme;
  const mode = theme.mode ?? (darkMode ? "dark" : "light");
  const StatusIcon = darkMode ? MoonStar : Sun;

  let detail = t(darkMode ? "display.status.darkDetail" : "display.status.lightDetail");
  if (syncWithTime) {
    const inDark = isWithinSchedule(schedule, now);
    detail = t("display.status.scheduleDetail", {
      theme: t(inDark ? "display.status.light" : "display.status.dark"),
      time: time(inDark ? schedule.end : schedule.start),
      duration: formatDuration(minutesUntilSwitch(schedule, now)),
    });
  } else if (mode === "system") {
    detail = t("display.status.systemDetail", {
      theme: t(systemDark ? "display.status.dark" : "display.status.light"),
    });
  }

  const badge = t(
    syncWithTime ? "display.status.badgeScheduled" : mode === "system" ? "display.status.badgeSystem" : "display.status.badgeManual",
  );

  return (
    <div
      className={`border rounded-4 p-3 d-flex align-items-center gap-3 ${tone.card}`}
      style={{
        background: darkMode
          ? "linear-gradient(135deg, rgb(49 46 129 / 35%), rgb(30 27 75 / 10%))"
          : "linear-gradient(135deg, rgb(255 236 179 / 55%), rgb(224 242 254 / 45%))",
      }}
    >
      <span
        className="d-grid place-items-center rounded-circle flex-shrink-0"
        style={{
          width: 48,
          height: 48,
          background: darkMode ? "#1e1b4b" : "#fff",
          color: darkMode ? "#c7d2fe" : "#f59e0b",
          boxShadow: darkMode ? "0 0 0 6px rgb(99 102 241 / 15%)" : "0 0 0 6px rgb(245 158 11 / 15%)",
        }}
      >
        <StatusIcon size={22} strokeWidth={1.75} />
      </span>
      <div className="d-flex flex-column flex-grow-1 gap-1 overflow-hidden">
        <span className="fw-semibold lh-tight">{t(darkMode ? "display.status.darkOn" : "display.status.lightOn")}</span>
        <span className="text-iron-500 font-size-xs text-truncate">{detail}</span>
      </div>
      <span
        className={`font-size-xs fw-semibold rounded-pill px-2 py-1 flex-shrink-0 ${
          darkMode ? "bg-iron-900 text-iron-300" : "bg-white text-iron-600"
        }`}
      >
        {badge}
      </span>
    </div>
  );
}

function Display() {
  const { t } = useTranslation("settings");
  const { time } = useLocaleFormat();
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  const now = useNow(30000);
  const systemDark = useSystemDarkMode();
  const { darkMode, syncWithTime, schedule, notifyOnAutoSwitch } = theme;
  const mode = theme.mode ?? (darkMode ? "dark" : "light");
  const darkHours = formatDuration(scheduleDuration(schedule));
  const activePreset = SCHEDULE_PRESETS.find((preset) => preset.start === schedule.start && preset.end === schedule.end);

  return (
    <div
      className="scroll-bar-sm over-flow-x-hidden over-flow-y-auto height-auto d-flex flex-column pe-1"
      style={{ maxHeight: "84dvh" }}
    >
      <div className="setting-container d-flex flex-column gap-4 px-2 pb-3">
        <StatusCard theme={theme} now={now} systemDark={systemDark} />

        <SettingsSection title={t("display.appearance")} padded>
          <div
            role="radiogroup"
            aria-label={t("display.themeLabel")}
            className="d-grid gap-2"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(9.5rem, 1fr))" }}
          >
            {MODES.map((item) => (
              <ModeTile
                key={item.id}
                mode={item}
                selected={!syncWithTime && mode === item.id}
                darkMode={darkMode}
                onSelect={(id) => dispatch(setThemeMode(id))}
              />
            ))}
          </div>
          {syncWithTime && (
            <span className="text-iron-500 font-size-xs mt-2 px-1">
              {t("display.scheduleControlling")}
            </span>
          )}
        </SettingsSection>

        <SettingsSection title={t("display.automaticSwitching")} divided dividerInset="0 1rem 0 4rem">
          <ToggleRow
            id="theme-sync-with-time"
            icon={Clock}
            label={t("display.syncLabel")}
            description={t("display.syncDescription")}
            checked={syncWithTime}
            onChange={(value) => dispatch(setSyncWithTime(value))}
          />
          <ToggleRow
            id="theme-notify-auto-switch"
            icon={Bell}
            label={t("display.notifyLabel")}
            description={t("display.notifyDescription")}
            checked={notifyOnAutoSwitch}
            onChange={(value) => dispatch(setNotifyOnAutoSwitch(value))}
          />
        </SettingsSection>

        {syncWithTime && (
          <SettingsSection
            title={t("display.scheduleTitle")}
            padded
            action={<span className="text-iron-500 font-size-xs">{t("display.darkPerDay", { duration: darkHours })}</span>}
          >
            <div className="d-flex flex-column gap-3">
              <div className="d-flex flex-wrap gap-2">
                {SCHEDULE_PRESETS.map((preset) => {
                  const active = activePreset?.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => dispatch(setThemeSchedule({ start: preset.start, end: preset.end }))}
                      className={`d-flex align-items-center gap-2 rounded-pill px-3 py-1 font-size-xs fw-medium ${
                        active ? "bg-primary-500 text-white" : darkMode ? "bg-iron-900 text-iron-300" : "bg-iron-100 text-iron-600"
                      }`}
                      style={{ border: "none", transition: "background-color 160ms ease" }}
                    >
                      {active && <Check size={12} strokeWidth={3} />}
                      {t(`display.presets.${preset.id}`)}
                      <span className={active ? "" : "text-iron-500"}>
                        {time(preset.start)} – {time(preset.end)}
                      </span>
                    </button>
                  );
                })}
                {!activePreset && (
                  <span className="d-flex align-items-center gap-2 rounded-pill px-3 py-1 font-size-xs fw-medium bg-primary-500 text-white">
                    <Check size={12} strokeWidth={3} />
                    {t("display.custom")}
                  </span>
                )}
              </div>

              <div className="d-flex flex-wrap gap-3">
                <TimeField
                  id="theme-schedule-start"
                  label={t("display.starts")}
                  icon={Sunset}
                  value={schedule.start}
                  darkMode={darkMode}
                  onChange={(value) => dispatch(setThemeSchedule({ start: value }))}
                />
                <TimeField
                  id="theme-schedule-end"
                  label={t("display.returns")}
                  icon={Sunrise}
                  value={schedule.end}
                  darkMode={darkMode}
                  onChange={(value) => dispatch(setThemeSchedule({ end: value }))}
                />
              </div>

              <ScheduleTimeline schedule={schedule} now={now} darkMode={darkMode} />

              {schedule.start === schedule.end && (
                <span className="text-red-600 font-size-xs">
                  {t("display.sameTimes")}
                </span>
              )}
            </div>
          </SettingsSection>
        )}
      </div>
    </div>
  );
}

export default Display;
