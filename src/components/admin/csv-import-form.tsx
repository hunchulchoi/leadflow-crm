"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const defaultMapping = { customerName: "고객명", phone: "연락처", carModel: "차량", media: "매체", externalId: "외부ID" };

export function CsvImportForm() {
  const router = useRouter(); const [pending, setPending] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setMessage(""); setError("");
    try { const form = new FormData(event.currentTarget); form.set("mapping", JSON.stringify({ customerName: form.get("customerName"), phone: form.get("phone"), carModel: form.get("carModel"), media: form.get("media"), externalId: form.get("externalId") || undefined })); const response = await fetch("/api/admin/imports", { method: "POST", body: form }); const body = await response.json(); if (!response.ok) throw new Error(body.error); setMessage(`등록 ${body.importedCount}건 · 오류 ${body.errorCount}건. 원본과 오류 보고서를 보관했습니다.`); event.currentTarget.reset(); router.refresh(); } catch (cause) { setError(cause instanceof Error ? cause.message : "CSV를 등록하지 못했습니다."); } finally { setPending(false); }
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-bold text-slate-900">CSV 리드 일괄 등록</h2><p className="mt-2 text-sm text-slate-600">CSV 헤더명을 매핑해 유효 행만 등록하고, 원본 및 오류 보고서는 MinIO에 보관합니다.</p><form onSubmit={submit} className="mt-4 space-y-3"><label className="block text-sm font-medium text-slate-800">CSV 파일<input required name="file" accept=".csv,text/csv" type="file" className="mt-2 block text-sm" /></label><div className="grid gap-2 sm:grid-cols-5">{Object.entries(defaultMapping).map(([key,value])=><label key={key} className="text-xs text-slate-700">{({customerName:"고객명",phone:"연락처",carModel:"차량",media:"매체",externalId:"외부 ID"} as Record<string,string>)[key]}<input name={key} defaultValue={value} required={key!=="externalId"} className="mt-1 w-full rounded border border-slate-300 p-2"/></label>)}</div><button disabled={pending} className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? "등록 중…" : "검증 후 등록"}</button></form>{error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}{message && <p role="status" className="mt-3 text-sm text-[#3641c9]">{message}</p>}</section>;
}
