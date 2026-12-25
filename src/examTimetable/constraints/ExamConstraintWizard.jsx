import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import ConstraintWizard from "../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import {
  DayList,
  EmptyState,
  Note,
  Outline,
  Panel,
  PointList,
  Section,
  WizardFooter,
  WizardStep,
} from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import Button from "../../components/Buttons/Button";
import { configurationProblems } from "../../utils/examTimetable/buildRequest";
import { useExamSetup } from "./fields";
import { useKindState, useTimetableKind } from "../TimetableKindContext";
import T, { tr } from "../../i18n/T";

/**
 * Every exam constraint drawer follows the semester constraint drawers:
 *
 * 1. An introduction that asks the question the constraint answers and shows it on an example week to click
 *    (intro.Playground, see ExamPlaygrounds); without one, it says how the scheduler uses it, gives an
 *    example and outlines the steps.
 * 2. One step per decision (the main value first, then its exceptions).
 * 3. A review of the whole result with a "Change" link back to each step, a named save button and, for a
 *    constraint that can be switched off, a way to stop it.
 *
 * `editor`:
 *   intro: { title, description, Playground?, points, example }
 *   steps: [{ step, label, title, description, outline, Component, valid?(ctx) }]
 *     Component gets { setup, constraint, constraints, state, setState, goToStep }.
 *   review: { description, sections(ctx) => [{ label, hint, step, rows: [{ label, value, muted }], empty, render? }] }
 *     render?(): custom content in place of the rows (shown when rows is not empty).
 *   saveLabel, savedTitle, turnOff?: { label, isOn(constraints), apply(dispatch, kind) }
 *   initialState?(constraints, setup): state shared by the steps (e.g. chosen dates).
 * ctx is { constraints, setup, state }.
 */
export function makeExamConstraintEditor(editor) {
  const Intro = ({ nextStep, drawerData }) =>
    editor.intro?.Playground ? (
      <WizardStep
        title={editor.intro.title ?? drawerData.constraint?.name}
        description={editor.intro.description ?? drawerData.constraint?.description}
        footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
      >
        <Section label={tr("Try it")}>
          <editor.intro.Playground />
        </Section>
      </WizardStep>
    ) : (
    <WizardStep
      title={editor.intro?.title ?? drawerData.constraint?.name}
      description={editor.intro?.description ?? drawerData.constraint?.description}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("How it works")}>
        <Panel>
          <PointList items={editor.intro?.points ?? editor.points ?? []} />
        </Panel>
      </Section>

      {editor.intro?.example && (
        <Section>
          <Note icon="lucide:lightbulb">
            <strong><T>Example:</T></strong> {editor.intro.example}
          </Note>
        </Section>
      )}

      <Section label={tr("What you will set up")}>
        <Outline
          items={[
            ...editor.steps.map((step) => ({ title: step.label, text: step.outline ?? step.description })),
            { title: tr("Review"), text: tr("Check the result before saving.") },
          ]}
        />
      </Section>
    </WizardStep>
  );

  const makeStep = (entry, index) =>
    function Step({ nextStep, previousStep, goToStep, drawerData }) {
      const setup = useExamSetup();
      const constraints = useKindState((state) => state.constraints);
      const ctx = { constraints, setup, state: drawerData.state };
      const last = index === editor.steps.length - 1;
      return (
        <WizardStep
          title={entry.title}
          description={entry.description}
          footer={
            <WizardFooter
              onBack={previousStep}
              onNext={nextStep}
              nextLabel={last ? tr("Review") : tr("Continue")}
              nextDisabled={entry.valid ? !entry.valid(ctx) : false}
            />
          }
        >
          <entry.Component
            setup={setup}
            constraint={drawerData.constraint}
            constraints={constraints}
            state={drawerData.state}
            setState={drawerData.setState}
            goToStep={goToStep}
          />
        </WizardStep>
      );
    };

  const Review = ({ previousStep, handleClose, goToStep, drawerData }) => {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const constraints = useKindState((state) => state.constraints);
    const setup = useExamSetup();
    const ctx = { constraints, setup, state: drawerData.state };
    const sections = editor.review.sections(ctx);
    const problems = configurationProblems(constraints).filter((problem) => problem.key === drawerData.constraint?.key);
    const invalid = problems.length > 0 || editor.steps.some((step) => step.valid && !step.valid(ctx));

    const save = () => {
      editor.onSave?.(dispatch, kind, ctx);
      handleClose();
      toast.custom(
        <ToastSuccess
          title={editor.savedTitle ?? tr("Configuration Successful")}
          description={tr("Applied the next time you generate the {{noun}} timetable.", { noun: kind.noun })}
        />,
      );
    };

    const turnOff = () => {
      editor.turnOff.apply(dispatch, kind);
      handleClose();
    };

    return (
      <WizardStep
        title={tr("Review")}
        description={editor.review.description ?? tr("These settings are sent with the next generation of the {{noun}} timetable.", { noun: kind.noun })}
        footer={
          <WizardFooter
            onBack={previousStep}
            onNext={save}
            nextLabel={editor.saveLabel ?? tr("Save")}
            nextIcon="lucide:check"
            nextDisabled={invalid}
          />
        }
      >
        {problems.length > 0 && (
          <Section>
            {problems.map((problem) => (
              <Note key={problem.text} icon="lucide:triangle-alert">{problem.text}</Note>
            ))}
          </Section>
        )}

        {sections.map((section) => (
          <Section
            key={section.label}
            label={section.label}
            hint={section.hint}
            action={
              section.step && (
                <Button variant="ghost" size="sm" icon="lucide:pencil" onClick={() => goToStep(section.step)}>
                  <T>Change</T>
                </Button>
              )
            }
          >
            {section.rows.length === 0 ? (
              <span className="cw-muted font-size-xs">{section.empty ?? tr("Nothing set.")}</span>
            ) : section.render ? (
              section.render()
            ) : (
              <DayList>
                {section.rows.map((row, rowIndex) => (
                  <li key={`${row.label}-${rowIndex}`} className={`cw-dayrow ${row.muted ? "is-muted" : ""}`}>
                    <span className="cw-dayrow__day">{row.label}</span>
                    <span className="cw-dayrow__value">{row.value}</span>
                  </li>
                ))}
              </DayList>
            )}
          </Section>
        ))}

        {sections.length === 0 && <EmptyState icon="lucide:list" title={tr("Nothing set")} text={editor.emptyText ?? tr("The scheduler uses its defaults.")} />}

        {editor.turnOff?.isOn(constraints) && (
          <Section>
            <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
              {editor.turnOff.label}
            </Button>
          </Section>
        )}
      </WizardStep>
    );
  };

  const flow = [
    { step: "INTRO", label: tr("What it does"), component: Intro },
    ...editor.steps.map((entry, index) => ({ step: entry.step, label: entry.label, component: makeStep(entry, index) })),
    { step: "REVIEW", label: tr("Review"), component: Review },
  ];

  return function ExamConstraintEditor({ handleClose, constraint }) {
    const constraints = useKindState((state) => state.constraints);
    const setup = useExamSetup();
    // State the steps share that isn't a constraint value (e.g. the dates chosen for requests).
    const [state, setState] = useState(() => editor.initialState?.(constraints, setup) ?? {});
    return <ConstraintWizard flow={flow} constraint={constraint} handleClose={handleClose} drawerData={{ constraint, state, setState }} />;
  };
}
