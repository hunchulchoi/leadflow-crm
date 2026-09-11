"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ContractActionForm } from "@/components/contracts/contract-action-form";
import { DeliveryCorrectionForm } from "@/components/contracts/delivery-correction-form";
import { DeliveryForm } from "@/components/contracts/delivery-form";

type Props = {
  contractId: string;
  contractStatus: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  deliveryCompleted: boolean;
  deliveryCompletedDate?: Date;
  isAdmin: boolean;
  vehicleName: string;
};

export function ContractActionModal({ contractId, contractStatus, deliveryCompleted, deliveryCompletedDate, isAdmin, vehicleName }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const canChangeContract = contractStatus === "IN_PROGRESS" || contractStatus === "COMPLETED";
  const canCompleteDelivery = contractStatus === "COMPLETED" && !deliveryCompleted;
  const canCorrectDelivery = isAdmin && deliveryCompleted && deliveryCompletedDate;

  return <>
    <button type="button" onClick={() => setOpen(true)} className="min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">처리하기</button>
    <dialog ref={dialogRef} aria-describedby="contract-action-description" onCancel={(event) => { event.preventDefault(); setOpen(false); }} onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/45">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div><h2 className="text-lg font-semibold">계약·출고 처리</h2><p id="contract-action-description" className="mt-1 text-sm text-slate-600">{vehicleName} 계약의 상태를 변경합니다.</p></div>
        <button type="button" onClick={() => setOpen(false)} className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900" aria-label="처리 모달 닫기"><X aria-hidden="true" className="size-5" /></button>
      </div>
      <div className="max-h-[calc(100vh-11rem)] space-y-5 overflow-y-auto p-5">
        {canChangeContract && <ContractActionForm contractId={contractId} status={contractStatus} />}
        {canCompleteDelivery && <div className="border-t border-slate-200 pt-5"><h3 className="mb-3 text-sm font-semibold text-slate-900">출고 완료 처리</h3><DeliveryForm contractId={contractId} /></div>}
        {canCorrectDelivery && <div className="border-t border-slate-200 pt-5"><DeliveryCorrectionForm contractId={contractId} completedDate={deliveryCompletedDate} /></div>}
      </div>
    </dialog>
  </>;
}
