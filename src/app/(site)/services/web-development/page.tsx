import { ServiceDetailPage } from "@/components/services/ServiceDetailPage";
import { getServiceDetail } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

export const metadata = createPageMetadata({
  title: "Full-Stack Web Development",
  description:
    "ManuelTech GH designs and develops full-stack websites and web applications with carefully planned frontend, backend, data, and integration work.",
  path: "/services/web-development",
});

export default async function WebDevelopmentPage() {
  const service = await getServiceDetail("web-development");
  if (!service) {
    notFound();
  }

  return <ServiceDetailPage service={service} />;
}
