"use client";

import { useState, type CSSProperties } from "react";
import { calculateRevenue, money } from "@/lib/calculator.mjs";

export default function Calculator() {
  const [input, setInput] = useState({ worth: 2500, leads: 30, close: 15 });
  const result = calculateRevenue(input);
  const fields = [
    {
      key: "worth" as const,
      label: "What’s a new customer worth to you?",
      min: 250,
      max: 20000,
      step: 250,
      low: "R250",
      high: "R20,000+",
      value: money(input.worth),
    },
    {
      key: "leads" as const,
      label: "How many qualified leads a month?",
      min: 5,
      max: 100,
      step: 1,
      low: "5",
      high: "100",
      value: input.leads,
    },
    {
      key: "close" as const,
      label: "What share of those do you close?",
      min: 1,
      max: 50,
      step: 1,
      low: "1%",
      high: "50%",
      value: `${input.close}%`,
    },
  ];
  return (
    <section id="calculator" className="calculator-wrap">
      <div className="calculator reveal">
        <span className="eyebrow">FREE TOOL</span>
        <h2>
          How much revenue are
          <br className="desktop-break" /> missed leads costing you?
        </h2>
        <p className="calculator-intro">
          Set your own three numbers to see what a month of qualified leads would be worth to your
          business.
        </p>
        {fields.map((field) => (
          <div className="range-field" key={field.key}>
            <label htmlFor={`calc-${field.key}`}>
              {field.label}
              <strong>{field.value}</strong>
            </label>
            <input
              id={`calc-${field.key}`}
              type="range"
              min={field.min}
              max={field.max}
              step={field.step}
              value={input[field.key]}
              aria-valuetext={String(field.value)}
              style={
                {
                  "--fill": `${((input[field.key] - field.min) / (field.max - field.min)) * 100}%`,
                } as CSSProperties
              }
              onChange={(event) => setInput({ ...input, [field.key]: Number(event.target.value) })}
            />
            <div className="range-limits">
              <span>{field.low}</span>
              <span>{field.high}</span>
            </div>
          </div>
        ))}
        <div className="calculation-result" role="status" aria-live="polite" aria-atomic="true">
          <div>
            <strong data-testid="annual-revenue">{money(result.yearly)}</strong>
            <span> /year</span>
          </div>
          <p>in revenue at the numbers you entered</p>
          <span className="mono">
            <b>{money(result.monthly)}</b>/mo · <b>{result.customers}</b> new customers/mo
          </span>
        </div>
        <p className="calculator-note">
          This is arithmetic on the three numbers you set above (customer value × leads × close
          rate), not a projection of what we would deliver. If you don’t know your close rate yet,
          that’s the first thing worth measuring. See{" "}
          <a href="https://www.positionxero.com/blog/conversion-tracking-for-lead-generation">
            how to count your enquiries
          </a>{" "}
          for realistic starting inputs.
        </p>
        <a className="text-link" href="https://www.positionxero.com/contact">
          Talk through your numbers →
        </a>
      </div>
    </section>
  );
}
