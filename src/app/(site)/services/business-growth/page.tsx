import { ServiceDetailPage } from "@/components/services/ServiceDetailPage";
import { getServiceDetail } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

export const metadata = createPageMetadata({
  title: "Website Strategy and Business Growth",
  description:
    "Plan what your website should achieve: objectives, user journeys, conversion paths, lead capture, search foundations, and practical improvements.",
  path: "/services/business-growth",
});

export default async function BusinessGrowthPage() {
  const service = await getServiceDetail("business-growth");
  if (!service) {
    notFound();
  }

  return <ServiceDetailPage service={service} />;
}
