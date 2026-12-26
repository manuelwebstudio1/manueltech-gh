import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { featuredServices } from "../src/data/featured-services";
import { homeFaqs, servicesOverviewFaqs } from "../src/data/faq";
import { heroSlides } from "../src/data/hero-slides";
import { liveProjects } from "../src/data/live-projects";
import { processStages } from "../src/data/process";
import { projectFilters, projects } from "../src/data/projects";
import { serviceDetails, serviceSummaries } from "../src/data/services";

function loadEnvLocal() {
  const file = resolve(process.cwd(), ".env.local");
  const text = readFileSync(file, "utf8");

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const separator = line.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    process.env[key] = value;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function upsert(table: string, rows: Record<string, unknown>[], onConflict: string) {
  const { error } = await supabase.from(table).upsert(rows, { onConflict });
  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }
}

async function replaceTable(table: string, rows: Record<string, unknown>[]) {
  const { error: deleteError } = await supabase.from(table).delete().gte("sort_order", 0);
  if (deleteError) {
    throw new Error(`${table} delete: ${deleteError.message}`);
  }

  if (!rows.length) {
    return;
  }

  const { error } = await supabase.from(table).insert(rows);
  if (error) {
    throw new Error(`${table} insert: ${error.message}`);
  }
}

async function main() {
  await upsert(
    "projects",
    projects.map((project, index) => ({
      slug: project.slug,
      name: project.name,
      industry: project.industry,
      type: project.type,
      summary: project.summary,
      description: project.description,
      preview: project.preview,
      technologies: project.technologies,
      status: project.status,
      demo_url: project.demoUrl ?? null,
      case_study_url: project.caseStudyUrl ?? null,
      features: project.features,
      goals: project.goals,
      sort_order: index + 1,
    })),
    "slug",
  );

  await replaceTable(
    "live_projects",
    liveProjects.map((project, index) => ({
      name: project.name,
      href: project.href,
      image: project.image,
      labels: [...project.labels],
      description: project.description,
      sort_order: index + 1,
    })),
  );

  await upsert(
    "services",
    serviceSummaries.map((service, index) => ({
      slug: service.slug,
      title: service.title,
      short_title: service.shortTitle,
      description: service.description,
      href: service.href,
      icon: service.icon,
      sort_order: index + 1,
    })),
    "slug",
  );

  await upsert(
    "service_details",
    Object.values(serviceDetails).map((detail) => ({
      slug: detail.slug,
      title: detail.title,
      eyebrow: detail.eyebrow,
      headline: detail.headline,
      introduction: detail.introduction,
      problem: detail.problem,
      solution: detail.solution,
      capabilities: detail.capabilities,
      deliverables: detail.deliverables,
      optional_work: detail.optionalWork,
      scoping_needs: detail.scopingNeeds,
      process: detail.process,
      faqs: detail.faqs,
      related_project_slugs: detail.relatedProjectSlugs,
    })),
    "slug",
  );

  await replaceTable("faqs", [
    ...homeFaqs.map((item, index) => ({
      collection: "home",
      question: item.question,
      answer: item.answer,
      sort_order: index + 1,
    })),
    ...servicesOverviewFaqs.map((item, index) => ({
      collection: "services",
      question: item.question,
      answer: item.answer,
      sort_order: index + 1,
    })),
  ]);

  await replaceTable(
    "process_stages",
    processStages.map((stage, index) => ({
      number: stage.number,
      title: stage.title,
      summary: stage.summary,
      objective: stage.objective,
      activities: stage.activities,
      client_involvement: stage.clientInvolvement,
      deliverables: stage.deliverables,
      completion_criteria: stage.completionCriteria,
      sort_order: index + 1,
    })),
  );

  await replaceTable(
    "hero_slides",
    heroSlides.map((slide, index) => ({
      src: slide.src,
      alt: slide.alt,
      label: slide.label,
      sort_order: index + 1,
    })),
  );

  await replaceTable(
    "featured_services",
    featuredServices.map((service, index) => ({
      number: service.number,
      title: service.title,
      description: service.description,
      href: service.href,
      sort_order: index + 1,
    })),
  );

  await replaceTable("team_members", [
    {
      name: "Emmanuel Kwesi Matthew",
      role: "Founder & CEO | Full-Stack Developer",
      image: "/about/emmanuel-kwesi-matthew.png",
      alt: "Emmanuel Kwesi Matthew, Founder and CEO of ManuelTech GH.",
      object_position: "object-[center_12%]",
      sort_order: 1,
    },
    {
      name: "Enerst Smith",
      role: "Junior Web Developer",
      image: "/about/enerst-smith.jpg",
      alt: "Enerst Smith, Junior Web Developer at ManuelTech GH.",
      object_position: "object-[center_12%]",
      sort_order: 2,
    },
    {
      name: "Brian Yeboah",
      role: "Product Designer",
      image: "/about/brian-yeboah.jpg",
      alt: "Brian Yeboah, Product Designer at ManuelTech GH.",
      object_position: "object-[center_18%]",
      sort_order: 3,
    },
  ]);

  await upsert(
    "project_filters",
    projectFilters.map((label, index) => ({ label, sort_order: index + 1 })),
    "label",
  );

  await upsert(
    "industries",
    [
      "Real Estate",
      "Construction",
      "Retail & E-commerce",
      "Education",
      "Hospitality",
      "Healthcare",
      "Logistics",
      "Professional Services",
    ].map((label, index) => ({ label, sort_order: index + 1 })),
    "label",
  );

  await replaceTable("about_values", [
    {
      title: "Clarity",
      copy: "We prefer precise language, explicit scope, and honest limits over slogans.",
      sort_order: 1,
    },
    {
      title: "Usefulness",
      copy: "A website earns its place when visitors can understand the offer and take a useful next step.",
      sort_order: 2,
    },
    {
      title: "Craft",
      copy: "Responsive layouts, maintainable code, and accessible interfaces are treated as standard work, not extras.",
      sort_order: 3,
    },
    {
      title: "Stewardship",
      copy: "We collect only the information needed to respond, and we do not invent credentials or results.",
      sort_order: 4,
    },
  ]);

  console.log("Supabase content seed complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
