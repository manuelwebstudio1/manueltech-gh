import { Suspense } from "react";
import { LoginForm } from "@/app/admin/login/LoginForm";

export const instant = false;

export const metadata = {
  title: "Admin sign in | ManuelTech",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main id="main-content" className="admin-app flex min-h-screen items-center justify-center bg-[#0B1220] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#2563EB] uppercase">ManuelTech</p>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#0B1220]">Admin Console</h1>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">
          Sign in with an authorised administrator account. Public registration is disabled.
        </p>
        <div className="mt-8">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
