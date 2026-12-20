import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import Button from "../../../../../components/Buttons/Button";
import ClassCountInput from "../../Schedule/DailyClassLimit/ClassCountInput";
import FrequencyCells from "./FrequencyCells";
import { MAX_FREQUENCY } from "./courseFrequency";
import T, { tr } from "../../../../../i18n/T";

/** One course in a list: title, its maximum (editable when `onChange`), its day as cells. */
function CourseFrequencyRow({ title, max, dayPeriods, isCustom = false, onChange, onRemove }) {
  return (
    <li className="cw-dayrow cw-hoursrow">
      <span className="cw-dayrow__day text-truncate" title={title}>
        {title}
      </span>
      <span className="cw-dayrow__value">
        <span className="d-flex flex-row flex-wrap align-items-center gap-3">
          {onChange ? (
            <ClassCountInput
              compact
              size="sm"
              label={tr("Most periods a day of {{title}}", { title })}
              value={max}
              min={1}
              max={MAX_FREQUENCY}
              onChange={onChange}
            />
          ) : null}
          <FrequencyCells max={max} periods={dayPeriods} />
        </span>
      </span>
      <span className="cw-dayrow__meta">
        {isCustom && !onRemove && <Badge variant={BADGE_VARIANT.PRIMARY}><T>Own</T></Badge>}
        {onRemove && (
          <Button variant="ghost" size="sm" icon="lucide:x" onClick={onRemove} aria-label={tr("Remove {{title}}", { title })} title={tr("Remove {{title}}", { title })} />
        )}
      </span>
    </li>
  );
}

export default CourseFrequencyRow;
