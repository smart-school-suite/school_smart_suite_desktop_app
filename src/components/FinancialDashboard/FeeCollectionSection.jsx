import { HelpCircle } from "lucide-react";
import Popover from "../Popover/Popover";
import FeeCollectionCard from "./FeeCollectionCard";
import SectionHeader from "./SectionHeader";
import { SECTION_IDS, formatPercent } from "./financeTheme";

const CHART_FOR = { tuition: "area", registration: "bars", additional: "line" };

/**
 * Section B: how well each fee type is being collected. One card per fee,
 * same structure so they compare at a glance; each with the micro chart
 * that suits its rhythm.
 */
export default function FeeCollectionSection({ summary, money }) {
  const { fees, outstanding, period, highlight } = summary;
  const against = period.previous?.label;
  return (
    <section className="sss-fin-section" id={SECTION_IDS.collection} tabIndex={-1} aria-labelledby="fin-collection-title">
      <SectionHeader
        id="fin-collection-title"
        eyebrow="Is the money coming in?"
        title="Fee collection"
        description={`${formatPercent(outstanding.rate)} of what students owed for ${period.label} has been collected so far.`}
        aside={
          <Popover
            placement="bottom-end"
            ariaLabel="How collection is calculated"
            triggerClassName="sss-fin-link"
            trigger={
              <>
                <HelpCircle size={13} aria-hidden="true" /> How it's calculated
              </>
            }
          >
            <div className="sss-fin-detail" style={{ maxWidth: "20rem" }}>
              <span className="fw-semibold font-size-sm">Reading these figures</span>
              <ul className="sss-fin-help">
                <li>
                  <b>Expected</b>: what students owed at the start of the period plus what was billed during it.
                </li>
                <li>
                  <b>Collected</b>: payments received during the period.
                </li>
                <li>
                  <b>Outstanding</b>: expected minus collected, still owed at the end of the period.
                </li>
                <li>
                  <b>Collection rate</b>: collected ÷ expected. The tick on the bar is the rate for {against ?? "the comparison period"}.
                </li>
              </ul>
            </div>
          </Popover>
        }
      />
      <div className="row g-3">
        {fees.map((fee) => (
          <div key={fee.key} className="col-12 col-md-6 col-xl-4">
            <FeeCollectionCard fee={fee} money={money} against={against} highlight={highlight} chart={CHART_FOR[fee.key]} featured={fee.key === "tuition"} />
          </div>
        ))}
      </div>
    </section>
  );
}
