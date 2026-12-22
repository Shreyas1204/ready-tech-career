"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/roadmaps/Sidebar";
import RoadmapView from "@/components/roadmaps/RoadmapView";
import NodeDetailsModal from "@/components/roadmaps/NodeDetailsModal";
import { roadmapsData, type RoadmapNode } from "@/lib/roadmaps-data";
import Header from "@/components/Header";
import { Menu, RotateCcw } from "lucide-react";

const STORAGE_KEY = "rtc_roadmap_progress_v1";

export default function RoadmapsPage() {
  const [selectedRoadmap, setSelectedRoadmap] = useState("frontend");
  const [completedNodes, setCompletedNodes] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel, setFilterLevel] = useState("all");
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load saved progress from localStorage (no login required)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompletedNodes(new Set(parsed));
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const persistProgress = (next: Set<string>) => {
    setCompletedNodes(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleNodeCompletion = (nodeId: string) => {
    const next = new Set(completedNodes);
    if (next.has(nodeId)) next.delete(nodeId);
    else next.add(nodeId);
    persistProgress(next);
  };

  const openNodeDetails = (node: RoadmapNode) => setSelectedNode(node);
  const closeNodeDetails = () => setSelectedNode(null);
  const resetProgress = () => persistProgress(new Set());

  const currentRoadmap =
    roadmapsData[selectedRoadmap as keyof typeof roadmapsData];
  const filteredNodes = currentRoadmap.nodes.filter((node) => {
    const matchesSearch = node.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === "all" || node.level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="min-h-screen bg-transparent text-gray-200">
      <Header />

      {/* Floating Controls for Sidebar & Progress */}
      <div className="fixed left-6 bottom-6 z-30 flex items-center gap-2">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="px-5 py-3 bg-blue-600 text-white rounded-full shadow-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Menu className="w-5 h-5" />
          <span className="font-semibold text-sm">Roadmaps</span>
        </button>

        {completedNodes.size > 0 && (
          <button
            onClick={resetProgress}
            title="Reset saved progress"
            className="p-3 bg-black/70 border border-white/20 text-gray-300 hover:text-white rounded-full shadow-xl transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <Sidebar
          roadmaps={roadmapsData}
          selectedRoadmap={selectedRoadmap}
          setSelectedRoadmap={setSelectedRoadmap}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterLevel={filterLevel}
          setFilterLevel={setFilterLevel}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="w-full">
          <RoadmapView
            roadmap={currentRoadmap}
            filteredNodes={filteredNodes}
            completedNodes={completedNodes}
            onNodeClick={toggleNodeCompletion}
            onNodeDetailsClick={openNodeDetails}
          />
        </div>
      </div>

      {selectedNode && (
        <NodeDetailsModal
          node={selectedNode}
          onClose={closeNodeDetails}
          completedNodes={completedNodes}
          onToggleComplete={toggleNodeCompletion}
          roadmapKey={selectedRoadmap}
        />
      )}
    </div>
  );
}
