"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/src/lib/attribution";

/** Remembers utm_* and fbclid from the landing URL for the lead form. Renders nothing. */
export default function AttributionCapture() {
  useEffect(() => {
    captureAttribution();
  }, []);
  return null;
}
