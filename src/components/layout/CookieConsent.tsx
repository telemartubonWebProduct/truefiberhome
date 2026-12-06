"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, CONSENT_KEY } from "@/src/lib/consent";

type GtagWindow = typeof window & {
  gtag?: (...args: unknown[]) => void;
};

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  // /pin does one job for customers coming from Messenger: no banner with links away.
  const isHiddenRoute = usePathname()?.startsWith("/pin");

  useEffect(() => {
    const accepted = window.localStorage.getItem(CONSENT_KEY) === "true";
    if (accepted) {
      (window as GtagWindow).gtag?.("consent", "update", {
        ad_storage: "granted",
        analytics_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
      });
      return;
    }
    setOpen(true);
  }, []);

  const handleAccept = () => {
    window.localStorage.setItem(CONSENT_KEY, "true");
    (window as GtagWindow).gtag?.("consent", "update", {
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
    });
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setOpen(false);
  };

  if (!open || isHiddenRoute) return null;

  return (
    <aside
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[110] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      aria-label="การตั้งค่าคุกกี้"
    >
      {/* Phones get one compact row: the full-height card covered the hero's main buttons. */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-[780px] items-center gap-3 rounded-lg border border-white/10 bg-slate-950/95 p-3 text-white shadow-2xl backdrop-blur-md sm:p-4">
        <div className="min-w-0 flex-1">
          <p className="hidden text-sm font-semibold sm:block">เราใช้คุกกี้เพื่อปรับปรุงประสบการณ์ของคุณ</p>
          <p className="text-xs leading-5 text-slate-300 sm:mt-1">
            <span className="sm:hidden">เว็บนี้ใช้คุกกี้วิเคราะห์การใช้งานและวัดผลโฆษณา </span>
            <span className="hidden sm:inline">
              คุกกี้ช่วยวิเคราะห์การใช้งาน (Google Analytics) และวัดผลโฆษณาของเราบน Google และ Facebook
              (Meta Pixel) อ่านรายละเอียดใน{" "}
            </span>
            <Link
              href="/termsAndPrivacy"
              className="font-medium text-sky-300 underline underline-offset-2"
            >
              นโยบายความเป็นส่วนตัว
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-9 rounded-md border border-slate-600 px-3 text-xs font-semibold text-slate-200 hover:bg-white/5"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="min-h-9 rounded-md bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 sm:px-4"
          >
            ยอมรับ<span className="hidden sm:inline">ทั้งหมด</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
