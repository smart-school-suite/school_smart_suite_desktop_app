import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { EmptyState, Section, TimeSpan, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { removeRequestedFreePeriodSlot } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  dayLabel,
  formatDuration,
  minutesBetween,
  sortDays,
  toMinutes,
} from "../../../../../utils/semesterTimetable/timeUtils";

import Button from "../../../../../components/Buttons/Button";
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const rF = useSelector(
    (state) => state.semesterTimetable.soft_constraints.requested_free_periods,
  );
  const days = sortDays(rF.days);
  const slotsFor = (day) =>
    [...(rF.slots.find((item) => item.day === day)?.slots ?? [])].sort(
      (a, b) =>
        (toMinutes(a.start_time?.value) ?? 0) -
        (toMinutes(b.start_time?.value) ?? 0),
    );
  const allSlots = rF.slots.flatMap((item) => item.slots ?? []);
  const totalMinutes = allSlots.reduce(
    (sum, slot) =>
      sum + (minutesBetween(slot.start_time?.value, slot.end_time?.value) ?? 0),
    0,
  );

  const save = () => {
    handleClose();
    toast.custom(
      <ToastSuccess
        title="Free periods saved"
        description="They will be applied the next time you generate."
      />,
    );
  };

  return (
    <WizardStep
      title="Review free periods"
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel="Save free periods"
          nextIcon="lucide:check"
        />
      }
    >
      <Section
        label={`${allSlots.length} free ${allSlots.length === 1 ? "period" : "periods"} on ${days.length} ${days.length === 1 ? "day" : "days"} · ${formatDuration(totalMinutes)}`}
        action={
          <Button
            variant="link"
            icon="lucide:pencil"
            onClick={() => goToStep("CONFIGURE_FREE_PERIOD")}
          >
            Change periods
          </Button>
        }
      >
        {days.length === 0 ? (
          <EmptyState
            title="No free periods yet"
          />
        ) : (
          <ul className="cw-daylist">
            {days.map((day) => {
              const slots = slotsFor(day);
              return (
                <li
                  key={day}
                  className={`cw-dayrow align-items-start ${slots.length ? "" : "is-muted"}`}
                >
                  <span className="cw-dayrow__day pt-1">{dayLabel(day)}</span>
                  <span className="cw-dayrow__value d-flex flex-column gap-1 py-1">
                    {slots.length ? (
                      slots.map((slot) => (
                        <span
                          key={slot.id}
                          className="d-flex align-items-center justify-content-between gap-2"
                        >
                          <TimeSpan
                            start={slot.start_time?.value}
                            end={slot.end_time?.value}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            danger
                            icon="lucide:x"
                            onClick={() =>
                              dispatch(
                                removeRequestedFreePeriodSlot({
                                  day,
                                  slotId: slot.id,
                                }),
                              )
                            }
                            aria-label="Remove free period"
                            title="Remove free period"
                          />
                        </span>
                      ))
                    ) : (
                      <span>No free periods set</span>
                    )}
                  </span>
                  <span className="cw-dayrow__meta pt-1">
                    {slots.length ? (
                      <Badge variant={BADGE_VARIANT.PRIMARY}>
                        {slots.length} {slots.length === 1 ? "period" : "periods"}
                      </Badge>
                    ) : (
                      <Badge variant={BADGE_VARIANT.NEUTRAL}>Empty</Badge>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </WizardStep>
  );
}

export default ReviewStep;
