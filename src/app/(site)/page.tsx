import { BusinessGrowth } from "@/components/home/BusinessGrowth";
import { Hero } from "@/components/home/Hero";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { IndustryStrip } from "@/components/home/IndustryStrip";
import { ProcessPreview } from "@/components/home/ProcessPreview";
import { ValueProposition } from "@/components/home/ValueProposition";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { WhyManuelTech } from "@/components/home/WhyManuelTech";
import { QuickCall } from "@/components/home/QuickCall";
import { ProjectInquiryCTA } from "@/components/ui/ProjectInquiryCTA";
import { getFaqs, getHeroSlides, getIndustries, getProcessStages } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "We Build Websites. We Engineer Business Growth.",
  description:
    "ManuelTech GH designs and develops professional websites, e-commerce experiences, and custom digital solutions that help businesses earn trust and create opportunities for growth.",
  path: "/",
});

export default async function HomePage() {
  const [slides, industries, stages, faqs] = await Promise.all([
    getHeroSlides(),
    getIndustries(),
    getProcessStages(),
    getFaqs("home"),
  ]);

  return (
    <>
      <Hero slides={slides} />
      <div>
        <IndustryStrip industries={industries} />
        <ValueProposition />
        <WhyChooseUs />
        <WhyManuelTech />
        <BusinessGrowth />
        <ProcessPreview stages={stages} />
        <HomeFAQ faqs={faqs} />
        <ProjectInquiryCTA />
      </div>
      <QuickCall />
    </>
  );
}
