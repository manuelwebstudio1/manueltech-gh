import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b border-line bg-white" />}>
        <Header />
      </Suspense>
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
