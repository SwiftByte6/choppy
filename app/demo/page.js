import ChoppyApp from "@/components/ChoppyApp";

export const metadata = {
  title: "Choppy — Screen Explorer (Demo)",
  description: "Explore all 27 Figma screens and interactive states for Choppy.",
};

export default function DemoPage() {
  return <ChoppyApp demoMode />;
}
