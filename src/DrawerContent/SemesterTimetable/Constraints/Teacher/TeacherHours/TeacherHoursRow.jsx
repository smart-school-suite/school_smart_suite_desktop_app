import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import Button from "../../../../../components/Buttons/Button";
import ClassCountInput from "../../Schedule/DailyClassLimit/ClassCountInput";
import HoursBar from "./HoursBar";
import T, { tr } from "../../../../../i18n/T";

/** One teacher in a list: name, their maximum (editable when `onChange`), their week as a bar. */
function TeacherHoursRow({ name, max, elsewhere, elsewhereDay, per = "a week", upTo = 80, isCustom = false, onChange, onRemove, scaleTo }) {
  return (
    <li className="cw-dayrow cw-hoursrow">
      <span className="cw-dayrow__day text-truncate" title={name}>
        {name}
      </span>
      <span className="cw-dayrow__value">
        <span className="d-flex flex-row flex-wrap align-items-center gap-3">
          {onChange ? (
            <ClassCountInput
              compact
              size="sm"
              label={tr("Most teaching hours {{per}} for {{name}}", { per, name })}
              value={max}
              min={1}
              max={upTo}
              onChange={onChange}
            />
          ) : (
            <span className="fw-semibold font-size-sm text-nowrap">{Number.isInteger(max) ? `${max} h` : "—"}</span>
          )}
          <HoursBar max={max} elsewhere={elsewhere} elsewhereDay={elsewhereDay} scaleTo={scaleTo} />
        </span>
      </span>
      <span className="cw-dayrow__meta">
        {isCustom && !onRemove && <Badge variant={BADGE_VARIANT.PRIMARY}><T>Own</T></Badge>}
        {onRemove && (
          <Button
            variant="ghost"
            size="sm"
            icon="lucide:x"
            onClick={onRemove}
            aria-label={tr("Remove {{name}}", { name })}
            title={tr("Remove {{name}}", { name })}
          />
        )}
      </span>
    </li>
  );
}

export default TeacherHoursRow;
