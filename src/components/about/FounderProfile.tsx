import { Container } from "@/components/ui/Container";

const team = [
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

export function FounderProfile() {
  return (
    <section className="founder-section bg-[#eef2f7] py-16 md:py-24">
      <Container>
        <h2 className="mb-10 text-center font-heading text-3xl font-extrabold tracking-tight text-navy uppercase md:mb-14 md:text-5xl">
          Expertise Behind This Agency
        </h2>
        <div className="grid gap-6 md:grid-cols-3 md:gap-5">
          {team.map((member) => (
            <article key={member.name} className="relative">
              <div className="overflow-hidden rounded-[28px] bg-[#d8dde4] shadow-[0_28px_70px_rgb(16_24_40_/_0.16)]">
                <img
                  src={member.image}
                  alt={member.alt}
                  className={`founder-portrait h-[24rem] w-full object-cover sm:h-[28rem] md:h-[32rem] ${member.objectPosition}`}
                />
              </div>
              <div className="founder-card absolute inset-x-3 bottom-3 rounded-2xl px-4 py-4 sm:inset-x-4 sm:bottom-4 sm:px-5">
                <p className="text-lg font-bold tracking-tight text-white sm:text-xl">{member.name}</p>
                <p className="mt-1 text-sm font-medium text-blue-bright">{member.role}</p>
                <p className="mt-1 text-xs tracking-wide text-white/65">ManuelTech GH</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
