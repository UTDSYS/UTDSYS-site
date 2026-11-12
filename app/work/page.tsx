import OurWork from "@/components/showcase/OurWork";

export const metadata = {
  title: "Our Work — UofT Decision Systems",
  description:
    "Studies and reports from the UofT Decision Systems quantitative and fundamental desks, each with the data behind it.",
};

/** Our Work: every study and report, by desk. It replaced the two research landing pages. */
export default function WorkPage() {
  return (
    <main className="relative">
      <OurWork page />
    </main>
  );
}
