import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  ChoiceCard,
  Note,
  Outline,
  Panel,
  PointList,
  SampleDay,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setBreakPeriodMode } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { BREAK_MODE, breakMode } from "../../../../../utils/semesterTimetable/breakMode";
import T, { tr } from "../../../../../i18n/T";

const WITHOUT_BREAK = [
  { time: "10:00", label: "Chemistry" },
  { time: "11:00", label: "Biology" },
  { time: "12:00", label: "Physics" },
  { time: "13:00", label: "History" },
];

const WITH_BREAK = [
  { time: "10:00", label: "Chemistry" },
  { time: "11:00", label: "Biology" },
  { time: "12:00", label: "Break", highlight: true },
  { time: "13:00", label: "Physics" },
];

function IntroductionStep({ nextStep, handleClose }) {
  const dispatch = useDispatch();
  const breakPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.break_period,
  );
  const mode = breakMode(breakPeriod);

  const useBreaks = () => {
    dispatch(setBreakPeriodMode(BREAK_MODE.BREAKS));
    nextStep();
  };

  const skipBreaks = () => {
    dispatch(setBreakPeriodMode(BREAK_MODE.NONE));
    handleClose?.();
    toast.custom(
      <ToastSuccess
        title={"No Break Periods"}
        description={"Classes will be scheduled back to back through the school day."}
      />,
    );
  };

  return (
    <WizardStep
      title={tr("Does your school have break periods?")}
      description={tr("Break periods are optional. A break is a block of the school day where no class can be placed; without one, classes follow each other back to back.")}
      footer={
        <WizardFooter
          nextDisabled
          hint={
            mode === BREAK_MODE.NONE
              ? "Currently: no break periods."
              : mode === BREAK_MODE.BREAKS
                ? "Currently: the school has breaks."
                : "Choose an option above to continue."
          }
        />
      }
    >
      <Section label={tr("Choose one")}>
        <div className="cw-choices">
          <ChoiceCard
            icon="lucide:coffee"
            title={tr("Yes, we have breaks")}
            text="Set a default break, days without one and any further breaks such as lunch."
            onClick={useBreaks}
            emphasis={mode === BREAK_MODE.BREAKS}
          />
          <ChoiceCard
            icon="lucide:arrow-right-to-line"
            title={tr("No break periods")}
            text="Classes follow each other through the day. You can add breaks later."
            onClick={skipBreaks}
            emphasis={mode === BREAK_MODE.NONE}
          />
        </div>
        {mode === BREAK_MODE.BREAKS && (
          <Note><T>Choosing "No break periods" removes the breaks you have set.</T></Note>
        )}
      </Section>

      <Section label={tr("How it works")}>
        <Panel>
          <PointList
            items={[
              "The timetable generator never schedules a class inside a break.",
              "One default break applies to every operating day, and you can add more, such as lunch.",
              "Breaks keep their time: the next class starts as soon as a break ends.",
              "Individual days can skip the breaks or use a different time.",
            ]}
          />
        </Panel>
      </Section>

      <Section label={tr("Effect on a school day")}>
        <div className="cw-samples">
          <SampleDay caption="Without a break" rows={WITHOUT_BREAK} />
          <SampleDay caption="With a 12:00 break" rows={WITH_BREAK} />
        </div>
      </Section>

      <Section label={tr("If you have breaks, you will set up")}>
        <Outline
          items={[
            {
              title: "Default break",
              text: "The break time used on a normal day.",
            },
            {
              title: "Days without a break",
              text: "Days where classes continue without a pause.",
            },
            {
              title: "Custom break days",
              text: "Days where the break starts or ends at another time.",
            },
            {
              title: "More breaks",
              text: "Other breaks in the day, such as a morning break or lunch.",
            },
            {
              title: "Review",
              text: "Confirm the break policy for the whole week.",
            },
          ]}
        />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
