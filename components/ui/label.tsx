"use client";

import * as React from "react";
import { clsx } from "clsx";

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, ...props }, ref) => (
    <label
      ref={ref}
      className={clsx("text-sm font-medium text-slate-800", className)}
      {...props}
    >
      {children}
    </label>
  )
);

Label.displayName = "Label";

