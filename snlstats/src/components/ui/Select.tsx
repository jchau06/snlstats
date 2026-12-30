import React from "react";
import type { SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  /** Layout classes for the wrapper, e.g. "shrink-0" or "w-full" */
  wrapperClassName?: string;
};

export function Select({
  wrapperClassName = "",
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <select
        {...props}
        className={`w-full appearance-none bg-neutral border border-secondary text-tertiary pl-4 pr-10 py-2 rounded-sm font-mono text-xs uppercase font-bold hover:border-primary focus:border-primary focus:outline-none transition-colors cursor-pointer ${className}`}
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-tertiary"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}