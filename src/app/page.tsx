import { ModeShell } from "@/components/overlay/ModeShell";
import { SimpleView } from "@/components/overlay/SimpleView";
import { jobs } from "@/data/experience";
import { contact, profile } from "@/data/profile";
import { SITE_URL } from "@/data/site";

const current = jobs.find((j) => j.current);

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE_URL,
  image: `${SITE_URL}${profile.photo.src}`,
  jobTitle: profile.jobTitle,
  worksFor: current ? { "@type": "Organization", name: current.company } : undefined,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  email: `mailto:${contact.email}`,
  telephone: contact.phone,
  sameAs: contact.socials.map((s) => s.href),
  knowsAbout: profile.knowsAbout,
  description: profile.bio,
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <ModeShell simple={<SimpleView />} />
    </>
  );
}
