"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const reasons = [
  "اطلاعات یا قیمت گمراه‌کننده است",
  "آگهی تکراری است",
  "تصاویر با ملک مطابقت ندارد",
  "ملک وجود ندارد یا فروخته شده است",
  "محتوای نامناسب یا مشکوک",
  "سایر موارد",
];

export default function ListingReportButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${encodeURIComponent(listingId)}/actions`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", reason, details }),
      });
      const data = await response.json().catch(() => ({})) as { error?: string };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(data.error || "ثبت گزارش انجام نشد.");
      setSuccess(true);
      setDetails("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="hd-report-button" onClick={() => { setOpen(true); setSuccess(false); setError(""); }}>
        <span aria-hidden="true">⚑</span><span>گزارش آگهی</span>
      </button>
      {open && (
        <div className="hd-report-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="hd-report-dialog" role="dialog" aria-modal="true" aria-labelledby="hd-report-title" dir="rtl">
            <div className="hd-report-heading"><h2 id="hd-report-title">گزارش این آگهی</h2><button type="button" onClick={() => setOpen(false)} aria-label="بستن">×</button></div>
            {success ? <div className="hd-report-success" role="status"><strong>گزارش ثبت شد.</strong><p>گزارش برای بررسی مدیران خانه‌یار ارسال شد.</p><button type="button" onClick={() => setOpen(false)}>بستن</button></div> : <>
              <label className="hd-report-field">دلیل گزارش<select value={reason} onChange={(event) => setReason(event.target.value)}>{reasons.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className="hd-report-field">توضیحات تکمیلی (اختیاری)<textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={4} placeholder="جزئیات بیشتر را بنویسید…" /></label>
              {error && <p className="hd-report-error" role="alert">{error}</p>}
              <div className="hd-report-actions"><button type="button" className="hd-report-cancel" onClick={() => setOpen(false)}>انصراف</button><button type="button" className="hd-report-submit" disabled={busy} onClick={() => void submit()}>{busy ? "در حال ارسال…" : "ثبت گزارش"}</button></div>
              <p className="hd-report-hint">برای ثبت گزارش باید وارد حساب خانه‌یار شوید. گزارش تکراری پذیرفته نمی‌شود.</p>
            </>}
          </section>
        </div>
      )}
    </>
  );
}
