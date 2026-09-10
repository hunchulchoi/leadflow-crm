type ImportJob = { id: string; fileName: string; status: string; result: unknown; errorSummary: string | null; createdAt: Date };

function counts(result: unknown) {
  if (!result || typeof result !== "object") return null;
  const value = result as Record<string, unknown>;
  return typeof value.importedCount === "number" && typeof value.errorCount === "number" ? `${value.importedCount}건 등록 · ${value.errorCount}건 오류` : null;
}

export function ImportHistory({ jobs }: { jobs: ImportJob[] }) {
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-bold text-slate-900">업로드 이력</h2><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-b text-slate-600"><tr><th className="px-2 py-3">파일</th><th className="px-2 py-3">상태</th><th className="px-2 py-3">결과</th><th className="px-2 py-3">등록 시각</th></tr></thead><tbody>{jobs.length ? jobs.map((job) => <tr key={job.id} className="border-b border-slate-100"><td className="px-2 py-3 font-medium">{job.fileName}</td><td className="px-2 py-3">{job.status}</td><td className="px-2 py-3 text-slate-600">{counts(job.result) ?? job.errorSummary ?? "처리 중"}</td><td className="px-2 py-3 text-slate-600">{job.createdAt.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</td></tr>) : <tr><td colSpan={4} className="px-2 py-5 text-slate-600">아직 업로드 이력이 없습니다.</td></tr>}</tbody></table></div></section>;
}
