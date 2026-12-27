import { About } from "@/components/about/about";
import { Arsenal } from "@/components/arsenal/arsenal";
import { Contact } from "@/components/contact/contact";
import { Footer } from "@/components/contact/footer";
import { Education } from "@/components/education/education";
import { Experience } from "@/components/experience/experience";
import { Hero } from "@/components/hero/hero";
import { Intro } from "@/components/intro/intro";
import { Hud } from "@/components/navigation/hud";
import { Work } from "@/components/projects/work";
import { Scene } from "@/components/scene/scene";
import { homeMetadata } from "@/lib/metadata";
import { JsonLd, personSchema } from "@/lib/structured-data";

export const metadata = homeMetadata;

export default function Home() {
  return (
    <>
      <JsonLd data={personSchema()} />
      <Hud />
      <Intro />
      <Scene />
      <div className="relative z-(--z-content)">
        <main id="main">
          <Hero />
          <About />
          <Work />
          <Experience />
          <Arsenal />
          <Education />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
