import { cache } from "react";
import { featuredServices as staticFeaturedServices } from "@/data/featured-services";
import { homeFaqs as staticHomeFaqs, servicesOverviewFaqs as staticServicesFaqs } from "@/data/faq";
import { heroSlides as staticHeroSlides } from "@/data/hero-slides";
import { liveProjects as staticLiveProjects } from "@/data/live-projects";
import { processStages as staticProcessStages } from "@/data/process";
import { projectFilters as staticProjectFilters, projects as staticProjects } from "@/data/projects";
import { serviceDetails as staticServiceDetails, serviceSummaries as staticServiceSummaries } from "@/data/services";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AboutValue,
  FaqItem,
  FeaturedService,
  HeroSlide,
  LiveProject,
  ProcessStage,
  Project,
  ProjectFilter,
  ProjectIndustry,
  ProjectPreviewKind,
  ProjectStatus,
  ServiceDetail,
  ServiceSummary,
  TeamMember,
} from "@/types";

const staticTeam: TeamMember[] = [
  {
    name: "Emmanuel Kwesi Matthew",
    role: "Founder & CEO | Full-Stack Developer",
    image: "/about/emmanuel-kwesi-matthew.png",
    alt: "Emmanuel Kwesi Matthew, Founder and CEO of ManuelTech GH.",
    objectPosition: "object-[center_12%]",
  },
  {
    name: "Enerst Smith",
    role: "Junior Web Developer",
    image: "/about/enerst-smith.jpg",
    alt: "Enerst Smith, Junior Web Developer at ManuelTech GH.",
    objectPosition: "object-[center_12%]",
  },
  {
    name: "Brian Yeboah",
    role: "Product Designer",
    image: "/about/brian-yeboah.jpg",
    alt: "Brian Yeboah, Product Designer at ManuelTech GH.",
    objectPosition: "object-[center_18%]",
  },
];

const staticIndustries = [
  "Real Estate",
  "Construction",
  "Retail & E-commerce",
  "Education",
  "Hospitality",
  "Healthcare",
  "Logistics",
  "Professional Services",
];

const staticAboutValues: AboutValue[] = [
  {
    title: "Clarity",
    copy: "We prefer precise language, explicit scope, and honest limits over slogans.",
  },
  {
    title: "Usefulness",
    copy: "A website earns its place when visitors can understand the offer and take a useful next step.",
  },
  {
    title: "Craft",
    copy: "Responsive layouts, maintainable code, and accessible interfaces are treated as standard work, not extras.",
  },
  {
    title: "Stewardship",
    copy: "We collect only the information needed to respond, and we do not invent credentials or results.",
  },
];

function mapProject(row: {
  slug: string;
  name: string;
  industry: string;
  type: string;
  summary: string;
  description: string;
  preview: string;
  technologies: string[] | null;
  status: string;
  demo_url: string | null;
  case_study_url: string | null;
  features: string[] | null;
  goals: string[] | null;
}): Project {
  return {
    slug: row.slug,
    name: row.name,
    industry: row.industry as ProjectIndustry,
    type: row.type,
    summary: row.summary,
    description: row.description,
    preview: row.preview as ProjectPreviewKind,
    technologies: row.technologies ?? [],
    status: row.status as ProjectStatus,
    demoUrl: row.demo_url || undefined,
    caseStudyUrl: row.case_study_url || undefined,
    features: row.features ?? [],
    goals: row.goals ?? [],
  };
}

function mapServiceDetail(row: {
  slug: string;
  title: string;
  eyebrow: string;
  headline: string;
  introduction: string;
  problem: string;
  solution: string;
  capabilities: ServiceDetail["capabilities"];
  deliverables: string[] | null;
  optional_work: string[] | null;
  scoping_needs: string[] | null;
  process: ServiceDetail["process"];
  faqs: ServiceDetail["faqs"];
  related_project_slugs: string[] | null;
}): ServiceDetail {
  return {
    slug: row.slug,
    title: row.title,
    eyebrow: row.eyebrow,
    headline: row.headline,
    introduction: row.introduction,
    problem: row.problem,
    solution: row.solution,
    capabilities: row.capabilities ?? [],
    deliverables: row.deliverables ?? [],
    optionalWork: row.optional_work ?? [],
    scopingNeeds: row.scoping_needs ?? [],
    process: row.process ?? [],
    faqs: row.faqs ?? [],
    relatedProjectSlugs: row.related_project_slugs ?? [],
  };
}

export const getProjects = cache(async (): Promise<Project[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticProjects;
  }

  const { data, error } = await supabase.from("projects").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticProjects;
  }

  return data.map(mapProject);
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | undefined> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticProjects.find((project) => project.slug === slug);
  }

  const { data, error } = await supabase.from("projects").select("*").eq("slug", slug).maybeSingle();
  if (error || !data) {
    return staticProjects.find((project) => project.slug === slug);
  }

  return mapProject(data);
});

export async function getRelatedProjects(slugs: string[]): Promise<Project[]> {
  if (!slugs.length) {
    return [];
  }

  const projects = await getProjects();
  return projects.filter((project) => slugs.includes(project.slug));
}

export const getProjectFilters = cache(async (): Promise<ProjectFilter[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return [...staticProjectFilters];
  }

  const { data, error } = await supabase.from("project_filters").select("label").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return [...staticProjectFilters];
  }

  return data.map((row) => row.label as ProjectFilter);
});

export const getLiveProjects = cache(async (): Promise<LiveProject[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticLiveProjects.map((project) => ({
      name: project.name,
      href: project.href,
      image: project.image,
      labels: [...project.labels],
      description: project.description,
    }));
  }

  const { data, error } = await supabase.from("live_projects").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticLiveProjects.map((project) => ({
      name: project.name,
      href: project.href,
      image: project.image,
      labels: [...project.labels],
      description: project.description,
    }));
  }

  return data.map((row) => ({
    name: row.name,
    href: row.href,
    image: row.image,
    labels: row.labels ?? [],
    description: row.description,
  }));
});

export const getServiceSummaries = cache(async (): Promise<ServiceSummary[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticServiceSummaries;
  }

  const { data, error } = await supabase.from("services").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticServiceSummaries;
  }

  return data.map((row) => ({
    slug: row.slug,
    title: row.title,
    shortTitle: row.short_title,
    description: row.description,
    href: row.href,
    icon: row.icon as ServiceSummary["icon"],
  }));
});

export const getServiceDetail = cache(async (slug: string): Promise<ServiceDetail | undefined> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticServiceDetails[slug];
  }

  const { data, error } = await supabase.from("service_details").select("*").eq("slug", slug).maybeSingle();
  if (error || !data) {
    return staticServiceDetails[slug];
  }

  return mapServiceDetail(data);
});

export const getFaqs = cache(async (collection: string): Promise<FaqItem[]> => {
  "use cache";
  const fallback = collection === "services" ? staticServicesFaqs : staticHomeFaqs;
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return fallback;
  }

  const { data, error } = await supabase
    .from("faqs")
    .select("question, answer")
    .eq("collection", collection)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    return fallback;
  }

  return data;
});

export const getProcessStages = cache(async (): Promise<ProcessStage[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticProcessStages;
  }

  const { data, error } = await supabase.from("process_stages").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticProcessStages;
  }

  return data.map((row) => ({
    number: row.number,
    title: row.title,
    summary: row.summary,
    objective: row.objective,
    activities: row.activities ?? [],
    clientInvolvement: row.client_involvement,
    deliverables: row.deliverables ?? [],
    completionCriteria: row.completion_criteria,
  }));
});

export const getHeroSlides = cache(async (): Promise<HeroSlide[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return [...staticHeroSlides];
  }

  const { data, error } = await supabase.from("hero_slides").select("src, alt, label").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return [...staticHeroSlides];
  }

  return data;
});

export const getFeaturedServices = cache(async (): Promise<FeaturedService[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return [...staticFeaturedServices];
  }

  const { data, error } = await supabase.from("featured_services").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return [...staticFeaturedServices];
  }

  return data.map((row) => ({
    number: row.number,
    title: row.title,
    description: row.description,
    href: row.href ?? null,
  }));
});

export const getTeamMembers = cache(async (): Promise<TeamMember[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticTeam;
  }

  const { data, error } = await supabase.from("team_members").select("*").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticTeam;
  }

  return data.map((row) => ({
    name: row.name,
    role: row.role,
    image: row.image,
    alt: row.alt,
    objectPosition: row.object_position,
  }));
});

export const getIndustries = cache(async (): Promise<string[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticIndustries;
  }

  const { data, error } = await supabase.from("industries").select("label").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticIndustries;
  }

  return data.map((row) => row.label);
});

export const getAboutValues = cache(async (): Promise<AboutValue[]> => {
  "use cache";
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return staticAboutValues;
  }

  const { data, error } = await supabase.from("about_values").select("title, copy").order("sort_order", { ascending: true });
  if (error || !data?.length) {
    return staticAboutValues;
  }

  return data;
});
