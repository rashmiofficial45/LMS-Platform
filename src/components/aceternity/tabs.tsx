"use client";

// Adapted from Aceternity UI Animated Tabs by Manu Arora.
// https://ui.aceternity.com/registry/tabs.json
import { domMax, LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Tab = {
  title: ReactNode;
  value: string;
  content: ReactNode;
};

type TabsProps = {
  tabs: Tab[];
  label: string;
  value?: string;
  onValueChange?: (value: string) => void;
  containerClassName?: string;
  activeTabClassName?: string;
  tabClassName?: string;
  contentClassName?: string;
};

export function Tabs({ tabs, label, value, onValueChange, containerClassName, activeTabClassName, tabClassName, contentClassName }: TabsProps) {
  const id = useId();
  const [internalValue, setInternalValue] = useState(tabs[0]?.value);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();
  const activeValue = value ?? internalValue;
  const activeTab = tabs.find((tab) => tab.value === activeValue) ?? tabs[0];

  if (!activeTab) return null;

  function select(nextValue: string) {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(tabs[next].value);
    buttons.current[next]?.focus();
  }

  return (
    <LazyMotion features={domMax} strict>
      <div className={containerClassName} role="tablist" aria-label={label}>
        {tabs.map((tab, index) => {
          const selected = activeTab.value === tab.value;
          return (
            <button
              key={tab.value}
              ref={(element) => { buttons.current[index] = element; }}
              type="button"
              role="tab"
              id={`${id}-tab-${tab.value}`}
              aria-controls={`${id}-panel-${tab.value}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.value)}
              onKeyDown={(event) => navigate(event, index)}
              className={tabClassName}
            >
              {selected && (reduceMotion ? (
                <span className={activeTabClassName} aria-hidden="true" />
              ) : (
                <m.span
                  layoutId={`${id}-active`}
                  transition={{ type: "spring", bounce: 0.18, duration: 0.4 }}
                  className={activeTabClassName}
                  aria-hidden="true"
                />
              ))}
              <span className="relative flex items-center gap-2">{tab.title}</span>
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.value}
          id={`${id}-panel-${tab.value}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab.value}`}
          tabIndex={0}
          hidden={activeTab.value !== tab.value}
          className={contentClassName}
        >
          {tab.content}
        </div>
      ))}
    </LazyMotion>
  );
}
