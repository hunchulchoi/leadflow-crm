type ImportJob = { id: string; fileName: string; status: string; result: unknown; errorSummary: string | null; createdAt: Date };

function counts(result: unknown) {
  if (!result || typeof result !== "object") return null;
  const value = result as Record<string, unknown>;
  return typeof value.importedCount === "number" && typeof value.errorCount === "number" ? `${value.importedCount}건 등록 · ${value.errorCount}건 오류` : null;
}

function resultMessage(job: ImportJob) {
  const result = counts(job.result);
  if (result) return result;
  if (job.status === "COMPLETED") return "완료 · 결과 집계 없음";
  if (job.status === "FAILED") return job.errorSummary ?? "실패 · 오류 내용을 확인할 수 없습니다.";
  return job.errorSummary ?? "처리 중";
}

const statusLabel: Record<string, string> = { RUNNING: "처리 중", COMPLETED: "완료", FAILED: "실패" };

export function ImportHistory({ jobs }: { jobs: ImportJob[] }) {
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-bold text-slate-900">업로드 이력</h2><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-b text-slate-600"><tr><th className="px-2 py-3">파일</th><th className="px-2 py-3">상태</th><th className="px-2 py-3">결과</th><th className="px-2 py-3">등록 시각</th></tr></thead><tbody>{jobs.length ? jobs.map((job) => <tr key={job.id} className="border-b border-slate-100"><td className="px-2 py-3 font-medium">{job.fileName}</td><td className="px-2 py-3"><span className={job.status === "COMPLETED" ? "rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-900" : job.status === "FAILED" ? "rounded bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-900" : "rounded bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900"}>{statusLabel[job.status] ?? job.status}</span></td><td className="px-2 py-3 text-slate-600">{resultMessage(job)}</td><td className="px-2 py-3 text-slate-600">{job.createdAt.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</td></tr>) : <tr><td colSpan={4} className="px-2 py-5 text-slate-600">아직 업로드 이력이 없습니다.</td></tr>}</tbody></table></div></section>;
}
