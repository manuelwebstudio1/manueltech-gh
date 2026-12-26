import { clientStatusLabel, enquiryStatusLabel, projectStatusLabel } from "@/lib/admin/labels";
import { cn } from "@/lib/utils";

const enquiryColors: Record<string, string> = {
  new: "bg-blue-50 text-[#2563EB] ring-blue-100",
  contacted: "bg-sky-50 text-sky-700 ring-sky-100",
  negotiating: "bg-amber-50 text-amber-700 ring-amber-100",
  converted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-slate-100 text-slate-600 ring-slate-200",
};

const projectColors: Record<string, string> = {
  planning: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-50 text-[#2563EB]",
  under_review: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  on_hold: "bg-rose-50 text-rose-700",
};

export function EnquiryBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", enquiryColors[status] ?? "bg-slate-100")}>
      {enquiryStatusLabel[status as keyof typeof enquiryStatusLabel] ?? status}
    </span>
  );
}

export function ProjectBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", projectColors[status] ?? "bg-slate-100")}>
      {projectStatusLabel[status as keyof typeof projectStatusLabel] ?? status}
    </span>
  );
}

export function ClientBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">
      {clientStatusLabel[status as keyof typeof clientStatusLabel] ?? status}
    </span>
  );
}
