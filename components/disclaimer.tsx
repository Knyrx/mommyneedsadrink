"use client";

import { AlertTriangle } from "lucide-react";
import { Card } from "./ui/card";

export const Disclaimer = () => (
  <Card className="bg-amber-50/70 border-amber-200 text-amber-900">
    <div className="flex items-start gap-3">
      <AlertTriangle className="h-5 w-5 mt-0.5" />
      <div className="space-y-1 text-sm leading-relaxed">
        <p className="font-semibold">Sicherheit zuerst.</p>
        <p>
          MilkWait liefert nur konservative SCHÄTZUNGEN. Der reale Stoffwechsel
          variiert stark durch Nahrung, Gesundheit, Medikamente, Schlaf u. v. m.
          Dies ist KEINE medizinische Beratung. Im Zweifel länger warten, abpumpen
          und verwerfen oder medizinischen Rat einholen.
        </p>
      </div>
    </div>
  </Card>
);

