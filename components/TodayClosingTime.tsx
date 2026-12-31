"use client";

import { useEffect, useState } from "react";
import { BUSINESS_HOURS, getTodayClosingDisplay } from "@/lib/delivery-policy";

/** Today's closing time. Read in the browser, since the pages around it are cached. */
export default function TodayClosingTime() {
  const [closing, setClosing] = useState<string>(BUSINESS_HOURS.sameDayCutoffDisplay);
  useEffect(() => setClosing(getTodayClosingDisplay()), []);
  return <>{closing}</>;
}
