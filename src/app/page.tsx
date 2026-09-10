import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import {
  CalendarCheck,
  Users,
  Database,
  FileCheck,
  TrendingUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { CHART_COLORS } from "@/lib/tokens";
import { requireUser } from "@/features/auth/require-user";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await requireUser();

  return (
    <AppShell
      user={user}
      currentPath="/"
      headerTitle="파이프라인 요약"
      headerAction={
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
            합성 데이터 (Synthetic)
          </span>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Intro banner */}
        <section
          aria-labelledby="overview-title"
          className="grid overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-2"
        >
          <div className="flex flex-col justify-center p-6 md:p-8">
            <div>
              <h2
                id="overview-title"
                className="text-lg font-bold text-slate-900 tracking-tight"
              >
                LeadFlow CRM에 오신 것을 환영합니다
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                광고 리드 유입부터 배정, 상담, 오픈DB, 계약, 출고까지 덮어쓰기 없는
                이력으로 추적합니다.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/today"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#465fff] hover:bg-[#3641c9] text-white text-sm font-medium rounded-lg shadow-xs transition-colors min-h-[44px]"
              >
                <CalendarCheck className="w-4 h-4" />
                오늘의 상담 바로가기
              </Link>
            </div>
          </div>
          <div className="relative order-first min-h-56 bg-slate-100 md:order-last md:min-h-[280px]">
            <Image
              src="/images/sales-consultation-showroom.png"
              alt="자동차 전시장에서 상담 중인 영업사원과 고객"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[65%_center]"
            />
          </div>
        </section>

        {/* Core KPI Cards with Canonical Colors */}
        <section aria-labelledby="kpi-title" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 id="kpi-title" className="text-sm font-semibold text-slate-900">
              핵심 영업 지표 (오늘 기준)
            </h3>
            <span className="text-xs text-slate-500">
              한국 표준시(KST) 기준 · 분자/분모 일치 검증
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* KPI 1: 신규 리드 */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>신규 리드</span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS.lead }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  0
                </span>
                <span className="text-xs text-slate-500">건</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">최초 유입 매체 귀속</p>
            </div>

            {/* KPI 2: 유효 통화 */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>유효 통화</span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS.contact }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  0
                </span>
                <span className="text-xs text-slate-500">건</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">통화 성공 고유 리드</p>
            </div>

            {/* KPI 3: 견적 발송 */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>견적 발송</span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS.quote }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  0
                </span>
                <span className="text-xs text-slate-500">건</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">상담 진행 견적 제출</p>
            </div>

            {/* KPI 4: 계약 완료 */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>계약 완료</span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS.contract }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  0
                </span>
                <span className="text-xs text-slate-500">건</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">계약 담당자 실적 귀속</p>
            </div>
          </div>
        </section>

        {/* Quick Navigation Cards */}
        <section aria-labelledby="quick-nav-title" className="space-y-3">
          <h3 id="quick-nav-title" className="text-sm font-semibold text-slate-900">
            주요 업무 바로가기
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/leads"
              className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#8091ff] hover:shadow-xs transition-all flex flex-col justify-between min-h-[110px]"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-[#eef2ff] text-[#465fff] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#465fff] group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">리드 관리</h4>
                <p className="text-xs text-slate-500 mt-0.5">전체 파이프라인 및 배정</p>
              </div>
            </Link>

            <Link
              href="/today"
              className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#8091ff] hover:shadow-xs transition-all flex flex-col justify-between min-h-[110px]"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-[#eef2ff] text-[#465fff] flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#465fff] group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">오늘의 상담</h4>
                <p className="text-xs text-slate-500 mt-0.5">재통화 예약 및 우선 통화</p>
              </div>
            </Link>

            <Link
              href="/open-pool"
              className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#8091ff] hover:shadow-xs transition-all flex flex-col justify-between min-h-[110px]"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Database className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">오픈DB 풀</h4>
                <p className="text-xs text-slate-500 mt-0.5">공개 리드 선착순 획득 (Pick)</p>
              </div>
            </Link>

            <Link
              href="/contracts"
              className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#8091ff] hover:shadow-xs transition-all flex flex-col justify-between min-h-[110px]"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FileCheck className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">계약 및 출고</h4>
                <p className="text-xs text-slate-500 mt-0.5">계약 완료 및 출고 일정 관리</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Operating Guarantees / Principles info */}
        <section className="p-4 bg-slate-100 rounded-xl text-xs text-slate-600 space-y-1.5 border border-slate-200">
          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#465fff]" />
            LeadFlow 감사 및 귀속 보증 원칙
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-slate-600">
            <li>모든 리드 변경 이력은 삭제/덮어쓰기 없이 이벤트로 누적 보관됩니다.</li>
            <li>광고 성과는 최초 유입매체, 계약 성과는 실제 계약담당자에게 귀속됩니다.</li>
            <li>취소된 계약은 계약률 및 실적 합산에서 제외되나 감사 이력에는 영구 보존됩니다.</li>
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
