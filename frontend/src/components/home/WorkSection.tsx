import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { Reveal } from "@/components/ui/Reveal";
import { getProjectsPage } from "@/lib/api";

export async function WorkSection() {
  const firstPage = await getProjectsPage(1);

  return (
    <section id="work" className="section container" aria-labelledby="work-title" style={{ paddingTop: 120 }}>
      <Reveal className="section-head">
        <h2 id="work-title" className="section-title chrome">
          Selected work
        </h2>
        <span className="muted" style={{ fontSize: 15 }}>
          Open a project for the full story
        </span>
      </Reveal>
      <ProjectGallery initial={firstPage} />
    </section>
  );
}
