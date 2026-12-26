"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import { Toaster } from "@/components/admin/Toaster";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  children,
  adminName,
  newCount,
}: {
  children: React.ReactNode;
  adminName: string;
  newCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-app min-h-screen bg-[#F8FAFC] text-[#0B1220]">
      <div className="lg:hidden flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <Link href="/admin" className="font-heading text-lg font-extrabold">
          ManuelTech
        </Link>
        <button type="button" className="rounded-lg p-2" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0B1220] text-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin" className="font-heading text-xl font-extrabold tracking-tight">
            ManuelTech
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="px-5 pb-4 text-xs tracking-[0.18em] text-white/40 uppercase">Admin Console</p>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-[#2563EB] text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/admin/enquiries" && newCount > 0 ? (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">{newCount}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm text-white/80">{adminName}</p>
          <form action={signOutAction}>
            <button type="submit" className="mt-3 inline-flex items-center gap-2 text-sm text-white/55 hover:text-white">
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-8 backdrop-blur lg:flex">
          <form action="/admin/enquiries" className="w-full max-w-md">
            <label className="sr-only" htmlFor="admin-search">
              Search enquiries
            </label>
            <input
              id="admin-search"
              name="q"
              placeholder="Search enquiries"
              className="h-10 w-full rounded-full border border-slate-200 bg-[#F8FAFC] px-4 text-sm outline-none ring-[#2563EB] focus:ring-2"
            />
          </form>
          {newCount > 0 ? (
            <Link href="/admin/enquiries?status=new" className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-[#2563EB]">
              {newCount} new {newCount === 1 ? "enquiry" : "enquiries"}
            </Link>
          ) : (
            <span className="shrink-0 text-sm text-[#64748B]">No new enquiries</span>
          )}
        </header>
        <main id="main-content" className="p-4 md:p-8">
          {children}
        </main>
      </div>
      <Toaster />
    </div>
  );
}
