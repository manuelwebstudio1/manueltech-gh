export const enquiryStatuses = ["new", "contacted", "negotiating", "converted", "rejected"] as const;
export const clientStatuses = ["lead", "active", "inactive", "archived"] as const;
export const projectStatuses = ["planning", "in_progress", "under_review", "completed", "on_hold"] as const;

export type EnquiryStatus = (typeof enquiryStatuses)[number];
export type ClientStatus = (typeof clientStatuses)[number];
export type ProjectStatusValue = (typeof projectStatuses)[number];

export const enquiryStatusLabel: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  negotiating: "Negotiating",
  converted: "Converted",
  rejected: "Rejected",
};

export const clientStatusLabel: Record<ClientStatus, string> = {
  lead: "Lead",
  active: "Active",
  inactive: "Inactive",
  archived: "Archived",
};

export const projectStatusLabel: Record<ProjectStatusValue, string> = {
  planning: "Planning",
  in_progress: "In Progress",
  under_review: "Under Review",
  completed: "Completed",
  on_hold: "On Hold",
};

export function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
