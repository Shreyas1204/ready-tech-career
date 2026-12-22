import Header from "@/components/Header";
import Link from "next/link";
import { Code2, Network, Map, Sparkles, ArrowRight } from "lucide-react";

const tools = [
  {
    href: "/problems",
    title: "Coding Problems",
    description:
      "Solve curated DSA problems in C, C++, and Java with real Docker-sandboxed execution.",
    icon: Code2,
  },
  {
    href: "/visualizer",
    title: "DSA Visualizers",
    description:
      "Step through Sorting Algorithms, Linked Lists, BST, AVL Trees, and Red-Black Trees interactively.",
    icon: Network,
  },
  {
    href: "/roadmaps",
    title: "Career Roadmaps",
    description:
      "Explore structured developer learning paths and track your progress locally in your browser.",
    icon: Map,
  },
  {
    href: "/chat",
    title: "AI Coding Mentor",
    description:
      "Get instant hints, explanations, and debugging help in a temporary, privacy-friendly chat.",
    icon: Sparkles,
  },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">ReadyTechCareer Hub</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Open-access showcase — no account required. Jump straight into any tool below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group p-6 rounded-2xl bg-black/40 border border-white/15 hover:border-primary/60 hover:bg-white/5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-semibold mb-2">{title}</h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {description}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:translate-x-1 transition-transform">
                Open <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
