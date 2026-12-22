"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const KEY = "crs-cookie";
const VISIT = "crs.visit";

function source() {
  const utm = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  if (utm && ["telegram", "google", "yandex", "vk", "referral", "bot"].includes(utm)) return utm;
  if (utm) return "campaign";
  if (!document.referrer) return "direct";
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) return "internal";
  if (host === "t.me" || host.endsWith(".telegram.org")) return "telegram";
  if (/(^|\.)(google|yandex)\.(com|ru)$/.test(host)) return "search";
  return "external";
}

function track(event: string) {
  try {
    if (localStorage.getItem(KEY) !== "analytics") return;
    const visit = JSON.parse(sessionStorage.getItem(VISIT) || "null") ||
      { visit: crypto.randomUUID(), source: source() };
    sessionStorage.setItem(VISIT, JSON.stringify(visit));
    void fetch("/api/funnel", { method: "POST", keepalive: true, referrerPolicy: "origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...visit, event }) }).catch(() => {});
  } catch { /* Storage restrictions must never prevent checkout. */ }
}

export default function CookiePlate() {
  const path = usePathname();
  const [visible, setVisible] = useState(false);
  const event = path === "/" ? "home" : path === "/login" || path === "/register" ? "login" :
    path === "/checkout" ? "checkout" : path.startsWith("/cabinet") ? "cabinet" : "";
  useEffect(() => {
    function settings() {
      if (location.hash === "#cookie-settings") setVisible(true);
    }
    try { if (path === "/" && !localStorage.getItem(KEY)) setVisible(true); } catch {}
    settings();
    if (event) track(event);
    function click(e: MouseEvent) {
      if (e.target instanceof Element && e.target.closest('a[href^="/checkout?"]')) track("plan");
    }
    window.addEventListener("hashchange", settings);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("hashchange", settings);
      document.removeEventListener("click", click, true);
    };
  }, [path, event]);
  function choose(enabled: boolean) {
    try {
      localStorage.setItem(KEY, enabled ? "analytics" : "necessary");
      if (!enabled) sessionStorage.removeItem(VISIT);
      else if (event) track(event);
    } catch {}
    if (location.hash === "#cookie-settings") history.replaceState(null, "", location.pathname + location.search);
    setVisible(false);
  }
  if (!visible) return null;
  return <aside className="cookie" aria-label="Настройки cookie">
    <div className="hd"><span><i /> cookie</span><span>01 / 01</span></div>
    <p>служебные cookie нужны для входа и оплаты. с твоего разрешения свяжем источник перехода и шаги до покупки с аккаунтом. <a href="/legal/cookies">подробнее</a></p>
    <div className="row">
      <button type="button" onClick={() => choose(false)}>только нужные</button>
      <button type="button" onClick={() => choose(true)}>с аналитикой</button>
    </div>
  </aside>;
}
