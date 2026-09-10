"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export type AdSpendItem = {
  id: string;
  yearMonth: string;
  media: string;
  campaign: string;
  amount: number;
  notes?: string | null;
  createdAt?: Date | string;
};

export function AdSpendForm({
  mediaOptions,
  campaignOptions,
  spends = [],
}: {
  mediaOptions: string[];
  campaignOptions: string[];
  spends?: AdSpendItem[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [media, setMedia] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  const campaigns = campaignOptions
    .filter((x) => x.startsWith(`${media}\u0000`))
    .map((x) => x.split("\u0000")[1]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/ad-spend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          yearMonth: month,
          media,
          campaign: selectedCampaign,
          amount: Number(amount),
          notes: notes.trim() || undefined,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessage("광고비를 저장했습니다.");
      setAmount("");
      setNotes("");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "저장하지 못했습니다.");
    }
  }

  async function remove(spend: AdSpendItem) {
    if (
      !window.confirm(
        `${spend.yearMonth} ${spend.media} · ${spend.campaign} 광고비(${spend.amount.toLocaleString()}원)를 삭제할까요?`,
      )
    ) {
      return;
    }
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/admin/ad-spend/${spend.id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error);
      }
      setMessage("광고비를 삭제했습니다.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "삭제하지 못했습니다.");
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900">광고비 등록 및 관리</h2>
          <p className="mt-1 text-sm text-slate-600">
            유입된 매체·캠페인 기준정보에서 선택하여 월별 광고비를 등록합니다. 잘못 입력된 테스트 광고비는 아래 목록에서 삭제할 수 있습니다.
          </p>
        </div>
        <p className="text-xs tabular-nums text-slate-600">등록됨 {spends.length}건</p>
      </div>

      <form onSubmit={submit} className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input
          required
          aria-label="집행연월"
          name="month"
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="min-h-10 rounded border border-slate-300 px-3 text-sm"
        />
        <select
          required
          aria-label="매체 선택"
          name="media"
          value={media}
          onChange={(e) => {
            setMedia(e.target.value);
            setSelectedCampaign("");
          }}
          className="min-h-10 rounded border border-slate-300 px-3 text-sm"
        >
          <option value="">매체 선택</option>
          {mediaOptions.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        <select
          required
          aria-label="캠페인 선택"
          name="campaign"
          value={selectedCampaign}
          onChange={(e) => setSelectedCampaign(e.target.value)}
          disabled={!media}
          className="min-h-10 rounded border border-slate-300 px-3 text-sm disabled:bg-slate-50 disabled:text-slate-400"
        >
          <option value="">캠페인 선택</option>
          {campaigns.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        <input
          required
          aria-label="집행금액"
          name="amount"
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="원 단위 금액 (예: 500000)"
          className="min-h-10 rounded border border-slate-300 px-3 text-sm"
        />
        <button
          disabled={!media || !selectedCampaign || !month}
          className="min-h-10 rounded bg-[#465fff] px-4 text-sm font-semibold text-white disabled:opacity-60"
        >
          저장
        </button>
      </form>

      {!mediaOptions.length && (
        <p className="mt-3 text-sm text-amber-800">
          아직 유입 매체 기준정보가 없습니다. 위 기준정보 등록 섹션에서 매체·캠페인을 먼저 등록해 주세요.
        </p>
      )}

      {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
      {message && <p role="status" className="mt-2 text-sm text-[#3641c9]">{message}</p>}

      <div className="mt-5 overflow-x-auto border-t border-slate-200 pt-3">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-3 py-2">집행연월</th>
              <th className="px-3 py-2">매체</th>
              <th className="px-3 py-2">캠페인</th>
              <th className="px-3 py-2 text-right">집행금액</th>
              <th className="px-3 py-2 text-right">관리</th>
            </tr>
          </thead>
          <tbody>
            {spends.map((spend) => (
              <tr key={spend.id} className="border-b border-slate-100">
                <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-900 tabular-nums">
                  {spend.yearMonth}
                </td>
                <td className="px-3 py-2.5 text-slate-700">{spend.media}</td>
                <td className="px-3 py-2.5 text-slate-700">{spend.campaign}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                  {spend.amount.toLocaleString()}원
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => remove(spend)}
                    className="min-h-9 px-2 text-sm font-semibold text-rose-700 hover:underline"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {!spends.length && (
              <tr>
                <td colSpan={5} className="px-3 py-5 text-center text-sm text-slate-600">
                  등록된 광고비 내역이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

