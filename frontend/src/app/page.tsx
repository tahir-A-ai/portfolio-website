import { AboutSection } from "@/components/home/AboutSection";
import { ContactSection } from "@/components/home/ContactSection";
import { ExperienceSection } from "@/components/home/ExperienceSection";
import { Hero } from "@/components/home/Hero";
import { WorkSection } from "@/components/home/WorkSection";
import { WritingSection } from "@/components/home/WritingSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkSection />
      <ExperienceSection />
      <WritingSection />
      <AboutSection />
      <ContactSection />
    </>
  );
}
