"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {getVariant} from "../../lib/analytics/client";

// The hero's second button, for the "quick" arm of the quick-lead test only.
// It renders after hydration, so the control arm's HTML is unchanged.
export default function QuickLeadButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(getVariant() === "quick");
  }, []);
  if (!show) return null;
  return (
    <Link
      href="/start?quick=1"
      data-track="hero-quick-lead"
      className="rounded-full px-6 py-3 text-base font-semibold text-white ring-1 ring-inset ring-white/70 hover:bg-white/10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      Have a coach text me
    </Link>
  );
}
