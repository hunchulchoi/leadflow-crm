import { OpenPoolQuotaForm } from "@/components/admin/open-pool-quota-form";
import { UserManagement } from "@/components/admin/user-management";
import { CsvImportForm } from "@/components/admin/csv-import-form";
import { ImportHistory } from "@/components/admin/import-history";
import { AdSpendForm } from "@/components/admin/ad-spend-form";
import { MarketingSourceForm } from "@/components/admin/marketing-source-form";
import { OpenPoolTransitionForm } from "@/components/admin/open-pool-transition-form";
import { AppShell } from "@/components/shell/app-shell";
import { requireAdmin } from "@/features/auth/require-user";
import { getDailyPickLimit } from "@/features/open-pool/quota";
import { getOpenTransitionPolicy } from "@/features/open-pool/quota";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdmin();
  const limit = await getDailyPickLimit();
  const transitionPolicy = await getOpenTransitionPolicy();
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true, isActive: true, isWorking: true }, orderBy: [{ isActive: "desc" }, { name: "asc" }] });
  const [importJobs, sources, spends] = await Promise.all([
    prisma.importJob.findMany({ select: { id: true, fileName: true, status: true, result: true, errorSummary: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.marketingSource.findMany({ select: { id: true, media: true, campaign: true }, orderBy: [{ media: "asc" }, { campaign: "asc" }] }),
    prisma.adSpend.findMany({ select: { id: true, yearMonth: true, media: true, campaign: true, amount: true, notes: true, createdAt: true }, orderBy: [{ yearMonth: "desc" }, { media: "asc" }, { campaign: "asc" }], take: 100 }),
  ]);
  const mediaOptions = [...new Set(sources.map((source) => source.media))];
  const campaignOptions = [...new Set(sources.flatMap((source) => source.campaign ? [`${source.media}\u0000${source.campaign}`] : []))];
  return (
    <AppShell user={user} currentPath="/admin" headerTitle="관리자 설정">
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-900">오픈DB Pick 정책</h2>
          <p className="mt-2 text-sm text-slate-600">영업사원이 하루에 획득할 수 있는 오픈DB 건수를 관리합니다. 변경 이력은 감사 로그에 남습니다.</p>
          <OpenPoolQuotaForm limit={limit} />
          <OpenPoolTransitionForm policy={transitionPolicy}/>
        </section>
        <MarketingSourceForm sources={sources} />
        <AdSpendForm mediaOptions={mediaOptions} campaignOptions={campaignOptions} spends={spends} />
        <CsvImportForm />
        <ImportHistory jobs={importJobs} />
        <UserManagement users={users} />
      </div>
    </AppShell>
  );
}
