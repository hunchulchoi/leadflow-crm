"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ManagedUser = { id: string; email: string; name: string; role: "ADMIN" | "SALES_REP"; isActive: boolean; isWorking: boolean };

async function api(path: string, method: "POST" | "PATCH", body: object) {
  const response = await fetch(path, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "요청을 처리하지 못했습니다.");
  return data;
}

export function UserManagement({ users }: { users: ManagedUser[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | ManagedUser["role"]>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("ko-KR");
    return users.filter((user) => (!keyword || `${user.name} ${user.email}`.toLocaleLowerCase("ko-KR").includes(keyword)) && (roleFilter === "ALL" || user.role === roleFilter) && (statusFilter === "ALL" || (statusFilter === "ACTIVE" ? user.isActive : !user.isActive)));
  }, [users, search, roleFilter, statusFilter]);
  async function run(action: () => Promise<unknown>, success: string) {
    setPending(true); setMessage(""); setError("");
    try { await action(); setMessage(success); router.refresh(); } catch (cause) { setError(cause instanceof Error ? cause.message : "요청을 처리하지 못했습니다."); } finally { setPending(false); }
  }
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    void run(() => api("/api/admin/users", "POST", { email: form.get("email"), name: form.get("name"), password: form.get("password"), role: form.get("role") }), "새 계정을 만들었습니다.");
  }
  function resetPassword(id: string) {
    const password = window.prompt("새 비밀번호를 입력하세요. 최소 12자이며 기존 세션은 즉시 종료됩니다.");
    if (password === null) return;
    void run(() => api(`/api/admin/users/${encodeURIComponent(id)}`, "PATCH", { password }), "비밀번호를 초기화하고 기존 세션을 종료했습니다.");
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5">
    <h2 className="text-xl font-bold text-slate-900">사용자 계정</h2><p className="mt-2 text-sm text-slate-600">재직 상태·역할·비밀번호가 바뀌면 해당 사용자의 모든 기존 세션이 즉시 종료됩니다.</p>
    <form onSubmit={create} className="mt-5 grid gap-3 md:grid-cols-4">
      <input required name="name" placeholder="이름" className="min-h-11 rounded-lg border border-slate-300 px-3" />
      <input required name="email" type="email" placeholder="이메일" className="min-h-11 rounded-lg border border-slate-300 px-3" />
      <input required name="password" type="password" minLength={12} placeholder="초기 비밀번호 (12자 이상)" className="min-h-11 rounded-lg border border-slate-300 px-3" />
      <div className="flex gap-2"><select aria-label="역할" name="role" defaultValue="SALES_REP" className="min-h-11 flex-1 rounded-lg border border-slate-300 px-3"><option value="SALES_REP">영업사원</option><option value="ADMIN">관리자</option></select><button disabled={pending} className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white disabled:opacity-60">계정 추가</button></div>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}{message && <p role="status" className="mt-3 text-sm text-[#3641c9]">{message}</p>}
    <div className="mt-5 flex flex-col gap-3 rounded-lg bg-slate-50 p-3 lg:flex-row lg:items-end"><label className="flex-1 text-sm font-medium text-slate-700">사용자 검색<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="이름 또는 이메일" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label><label className="text-sm font-medium text-slate-700">역할<select aria-label="역할 필터" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as typeof roleFilter)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"><option value="ALL">전체 역할</option><option value="SALES_REP">영업사원</option><option value="ADMIN">관리자</option></select></label><label className="text-sm font-medium text-slate-700">계정 상태<select aria-label="계정 상태 필터" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"><option value="ALL">전체 상태</option><option value="ACTIVE">재직</option><option value="INACTIVE">비활성</option></select></label><button type="button" onClick={() => { setSearch(""); setRoleFilter("ALL"); setStatusFilter("ALL"); }} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">초기화</button></div><p className="mt-3 text-sm font-medium text-slate-700" aria-live="polite">전체 {users.length}명 중 {filteredUsers.length}명 표시</p><div className="mt-3 overflow-x-auto rounded-lg border border-slate-200"><table className="min-w-full text-left text-sm"><thead className="bg-slate-100 text-slate-600"><tr><th className="px-3 py-3">이름</th><th className="px-3 py-3">이메일</th><th className="px-3 py-3">역할</th><th className="px-3 py-3">재직</th><th className="px-3 py-3">자동배정</th><th className="px-3 py-3">관리</th></tr></thead><tbody>{filteredUsers.map((user) => <tr key={user.id} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-3 py-3 font-medium">{user.name}</td><td className="px-3 py-3 text-slate-600">{user.email}</td><td className="px-3 py-3"><select aria-label={`${user.name} 역할`} disabled={pending} value={user.role} onChange={(event) => void run(() => api(`/api/admin/users/${encodeURIComponent(user.id)}`, "PATCH", { role: event.target.value }), "역할을 변경하고 기존 세션을 종료했습니다.")} className="rounded border border-slate-300 bg-white px-2 py-1"><option value="SALES_REP">영업사원</option><option value="ADMIN">관리자</option></select></td><td className="px-3 py-3"><button disabled={pending} onClick={() => void run(() => api(`/api/admin/users/${encodeURIComponent(user.id)}`, "PATCH", { isActive: !user.isActive }), user.isActive ? "계정을 비활성화하고 세션을 종료했습니다." : "계정을 활성화했습니다.")} className="rounded border border-slate-300 px-2 py-1">{user.isActive ? "재직" : "비활성"}</button></td><td className="px-3 py-3"><button disabled={pending || !user.isActive} onClick={() => void run(() => api(`/api/admin/users/${encodeURIComponent(user.id)}`, "PATCH", { isWorking: !user.isWorking }), "자동배정 상태를 변경했습니다.")} className="rounded border border-slate-300 px-2 py-1">{user.isWorking ? "사용" : "중지"}</button></td><td className="px-3 py-3"><button disabled={pending} onClick={() => resetPassword(user.id)} className="rounded border border-slate-300 px-2 py-1">비밀번호 초기화</button></td></tr>)}{filteredUsers.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-600">조건에 맞는 사용자가 없습니다. 검색어나 필터를 초기화해 보세요.</td></tr>}</tbody></table></div>
  </section>;
}
