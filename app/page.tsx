import LandscapeHero from "@/components/LandscapeHero";
import About from "@/components/About";
import OurWork from "@/components/showcase/OurWork";

/**
 * The home page: a scroll ride over a 3D loss landscape, who the group is,
 * then its work as showcases (Nav is rendered globally in the root layout). The
 * previous crest hero is still in components/Hero.tsx.
 */
export default function Home() {
  return (
    <main className="relative">
      <LandscapeHero />
      <About />
      <OurWork />
    </main>
  );
}
