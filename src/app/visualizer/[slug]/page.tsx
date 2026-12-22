import Header from "@/components/Header";
import DynamicVisualizer from "@/components/visualizers/DynamicVisualizer";

const formatTitle = (slug: string) =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export default async function VisualizerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = formatTitle(slug);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">{title}</h1>
        <DynamicVisualizer slug={slug} />
      </main>
    </div>
  );
}
