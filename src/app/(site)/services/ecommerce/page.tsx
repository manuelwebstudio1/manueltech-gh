import { ServiceDetailPage } from "@/components/services/ServiceDetailPage";
import { getServiceDetail } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

export const metadata = createPageMetadata({
  title: "E-commerce Development",
  description:
    "Create online shopping experiences with catalogue, cart, checkout, payment, and order handling planned around your products and operations.",
  path: "/services/ecommerce",
});

export default async function EcommercePage() {
  const service = await getServiceDetail("ecommerce");
  if (!service) {
    notFound();
  }

  return <ServiceDetailPage service={service} />;
}
