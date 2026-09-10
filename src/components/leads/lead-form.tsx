"use client";

import { FormEvent, useState } from "react";
import { AlertTriangle, CheckCircle2, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type SubmitResult = { leadId: string; duplicateCandidates: string[] };

export function LeadForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setIsSubmitting(true);
    const data = new FormData(event.currentTarget);
    const preferredTerm = data.get("preferredTerm")?.toString();
    const payload = {
      customerName: data.get("customerName"), phone: data.get("phone"), email: data.get("email") || undefined,
      vehicle: { carModel: data.get("carModel"), trim: data.get("trim") || undefined, rentalType: data.get("rentalType") || undefined, preferredTerm: preferredTerm ? Number(preferredTerm) : undefined },
      source: { media: data.get("media"), campaign: data.get("campaign") || undefined, creative: data.get("creative") || undefined },
    };

    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const body = await response.json() as SubmitResult & { error?: string };
      if (!response.ok) throw new Error(body.error ?? "리드를 등록하지 못했습니다.");
      setResult(body);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "리드를 등록하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (result) return (
    <section aria-live="polite" className="rounded-xl border border-[#c7d2fe] bg-[#eef2ff] p-6">
      <CheckCircle2 className="h-6 w-6 text-[#3641c9]" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-bold text-slate-900">리드를 등록했습니다</h2>
      <p className="mt-1 text-sm text-slate-700">Lead ID <span className="font-semibold tabular-nums">{result.leadId}</span>로 이력이 시작되었습니다.</p>
      {result.duplicateCandidates.length > 0 && <p className="mt-4 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900"><AlertTriangle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />같은 전화번호의 기존 리드 {result.duplicateCandidates.length}건이 있습니다. 이번 유입은 별도 Lead ID로 보존했습니다.</p>}
      <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => router.push(`/leads/${result.leadId}`)} className="min-h-10 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9]">등록 리드 열기</button><button type="button" onClick={() => { setResult(null); router.refresh(); }} className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50">추가 등록</button></div>
    </section>
  );

  return (
    <form onSubmit={submit} className="space-y-7" noValidate>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}
      <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="mb-3 text-base font-bold text-slate-900">고객 정보</legend><Field label="고객명" name="customerName" required /><Field label="전화번호" name="phone" type="tel" required hint="숫자와 하이픈 모두 입력할 수 있습니다." /><Field label="이메일" name="email" type="email" /></fieldset>
      <fieldset className="grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2"><legend className="mb-3 text-base font-bold text-slate-900">문의 차량</legend><Field label="차량명" name="carModel" required /><Field label="트림" name="trim" /><Field label="렌트·리스 유형" name="rentalType" /><Field label="희망 기간(개월)" name="preferredTerm" type="number" min="1" max="120" /></fieldset>
      <fieldset className="grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2"><legend className="mb-3 text-base font-bold text-slate-900">최초 유입 정보</legend><Field label="광고매체" name="media" required placeholder="예: 네이버, 메타, 엔카" /><Field label="캠페인" name="campaign" /><Field label="소재" name="creative" /></fieldset>
      <div className="flex items-center justify-between border-t border-slate-200 pt-5"><p className="text-xs text-slate-600">전화번호·이메일은 암호화하여 저장됩니다.</p><button disabled={isSubmitting} type="submit" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#3641c9] disabled:cursor-not-allowed disabled:bg-slate-400">{isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}{isSubmitting ? "등록 중" : "리드 등록"}</button></div>
    </form>
  );
}

function Field({ label, name, hint, required, ...input }: { label: string; name: string; hint?: string; required?: boolean; type?: string; min?: string; max?: string; placeholder?: string }) {
  return <label className="block text-sm font-semibold text-slate-800">{label}{required && <span className="ml-1 text-rose-700">*</span>}<input name={name} required={required} {...input} className="mt-2 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-500 focus:border-[#465fff]" />{hint && <span className="mt-1 block text-xs font-normal text-slate-600">{hint}</span>}</label>;
}
