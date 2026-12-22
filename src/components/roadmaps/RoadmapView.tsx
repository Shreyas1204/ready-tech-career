"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import ReactFlow, { 
  Node, 
  Edge, 
  MarkerType, 
  useNodesState, 
  useEdgesState, 
  ReactFlowProvider,
  Panel,
  // Background, // Removed Background import
  // BackgroundVariant, // Removed BackgroundVariant import
  ReactFlowInstance,
  Position 
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import RoadmapNode from '@/components/RoadmapNode';
import type { Roadmap, RoadmapNode as RoadmapNodeData } from '@/lib/roadmaps-data';
import { Map, CheckCircle2, ArrowLeft, ArrowRight, Target } from 'lucide-react';

interface RoadmapViewProps {
  roadmap: Roadmap;
  filteredNodes?: RoadmapNodeData[];
  completedNodes: Set<string>;
  onNodeClick: (nodeId: string) => void;
  onNodeDetailsClick: (node: RoadmapNodeData) => void;
}

const nodeTypes = { roadmap: RoadmapNode };
const NODE_WIDTH = 320;
const NODE_HEIGHT = 180;

// --- Layout Configuration ---
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // 'LR' = Left to Right (Horizontal Timeline)
  dagreGraph.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: 350 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const graphWidth = dagreGraph.graph().width || 1000;
  const graphHeight = dagreGraph.graph().height || 500;

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      // Using Position Enum to fix TypeScript error
      targetPosition: Position.Left,
      sourcePosition: Position.Right,
      position: {
        x: nodeWithPosition.x - (NODE_WIDTH / 2), 
        y: nodeWithPosition.y - (NODE_HEIGHT / 2),
      },
    };
  });

  return { nodes: layoutedNodes, edges, width: graphWidth, height: graphHeight };
};

export default function RoadmapView({ roadmap, completedNodes, onNodeClick, onNodeDetailsClick }: RoadmapViewProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [graphDimensions, setGraphDimensions] = useState({ width: 0, height: 0 });
  
  // Navigation State
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Progress Stats
  const totalNodes = roadmap?.nodes?.length || 0;
  const completedCount = completedNodes.size;
  const progress = totalNodes > 0 ? Math.round((completedCount / totalNodes) * 100) : 0;

  // --- 1. Initialize Nodes & Edges ---
  useEffect(() => {
    if (!roadmap || !roadmap.nodes) return;

    const initialNodes: Node[] = roadmap.nodes.map((node: RoadmapNodeData) => ({
      id: node.id,
      type: 'roadmap',
      data: { 
        label: node.title,
        level: node.level,
        description: node.description,
        resourceLink: node.links?.[0]?.url,
        isCompleted: completedNodes.has(node.id),
        status: completedNodes.has(node.id) ? 'completed' : 'pending',
        onToggle: () => onNodeClick(node.id),
        onDetails: () => onNodeDetailsClick(node),
      },
      position: { x: 0, y: 0 },
    }));

    const initialEdges: Edge[] = [];
    roadmap.nodes.forEach((node: RoadmapNodeData) => {
      if (node.prerequisites && node.prerequisites.length > 0) {
        node.prerequisites.forEach((prereqId: string) => {
          if (roadmap.nodes.find((n: RoadmapNodeData) => n.id === prereqId)) {
            const isPathCompleted = completedNodes.has(prereqId);
            initialEdges.push({
              id: `e-${prereqId}-${node.id}`,
              source: prereqId,
              target: node.id,
              type: 'smoothstep',
              pathOptions: { borderRadius: 20 },
              animated: false,
              style: { 
                stroke: isPathCompleted ? '#10b981' : '#cbd5e1', 
                strokeWidth: 2 
              },
              markerEnd: { 
                type: MarkerType.ArrowClosed, 
                color: isPathCompleted ? '#10b981' : '#cbd5e1',
              },
            });
          }
        });
      }
    });

    const { nodes: layoutedNodes, edges: layoutedEdges, width, height } = getLayoutedElements(
      initialNodes,
      initialEdges
    );

    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    setGraphDimensions({ width, height });

  }, [roadmap, completedNodes, setNodes, setEdges, onNodeClick, onNodeDetailsClick]); 

  // --- 2. Focus Logic ---
  const focusNode = useCallback((index: number) => {
    if (!rfInstance || nodes.length === 0 || !nodes[index]) return;

    const node = nodes[index];
    const x = node.position.x + (NODE_WIDTH / 2);
    const y = node.position.y + (NODE_HEIGHT / 2);

    rfInstance.setCenter(x, y, { zoom: 1, duration: 1200 });
    setCurrentStepIndex(index);
  }, [rfInstance, nodes]);

  // Initial Focus on First Node
  useEffect(() => {
    if (nodes.length > 0 && rfInstance && currentStepIndex === 0) {
      setTimeout(() => focusNode(0), 100); 
    }
  }, [rfInstance, nodes.length]); // Intentionally limited deps

  // --- 3. Interaction Handlers ---
  const handleNext = () => {
    if (currentStepIndex < nodes.length - 1) {
      focusNode(currentStepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      focusNode(currentStepIndex - 1);
    }
  };

  // Safe bounds calculation
  const translateExtent: [[number, number], [number, number]] = useMemo(() => {
    if (graphDimensions.width === 0) return [[-5000, -5000], [5000, 5000]];
    return [
      [-1000, -1000], 
      [graphDimensions.width + 1000, graphDimensions.height + 1000]
    ];
  }, [graphDimensions]);

  if (!roadmap) return <div>Loading...</div>;

  return (
    <div className="w-full flex flex-col h-full bg-transparent dark:bg-transparent">
      
      {/* Header */}
      <div className="w-full bg-transparent dark:bg-transparent border-b border-slate-200 dark:border-slate-800 px-8 py-6 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-transparent dark:bg-transparent border border-slate-200 dark:border-slate-700`}>
                    {roadmap.icon || <Map className="w-6 h-6 text-slate-700 dark:text-slate-200" />}
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{roadmap.title}</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-xl truncate">
                      {roadmap.description}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-4 bg-transparent dark:bg-transparent px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{progress}% Completed</span>
                </div>
            </div>
        </div>
      </div>

      {/* Canvas Container - FIXED HEIGHT HERE */}
      <div className="w-full relative bg-transparent dark:bg-transparent" 
           style={{ height: 'calc(100vh - 150px)', minHeight: '600px' }}>
        <ReactFlowProvider>
          <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onInit={setRfInstance}
              nodeTypes={nodeTypes}
              
              // Locked Viewport
              minZoom={0.5} 
              maxZoom={1}
              zoomOnPinch={true}
              zoomOnScroll={false}
              zoomOnDoubleClick={false}
              
              // Disable Manual Panning (Use buttons instead)
              panOnScroll={true}
              panOnDrag={false}
              preventScrolling={false}
              translateExtent={translateExtent}
              
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={true}
              
              proOptions={{ hideAttribution: true }}
              style={{ background: 'transparent' }}
          >
              {/* Dotted Background Removed Here */}
              
              {/* Navigation Controls - Moved to Top Center */}
              <Panel position="top-center" className="mt-4 pointer-events-auto">
                <div className="flex items-center gap-4 bg-transparent dark:bg-transparent p-2 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
                    
                    <button 
                      onClick={handlePrev}
                      disabled={currentStepIndex === 0}
                      className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-700 dark:text-slate-200"
                    >
                      <ArrowLeft className="w-6 h-6" />
                    </button>

                    <div className="flex flex-col items-center px-4 min-w-[120px]">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Current Step</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {currentStepIndex + 1} / {nodes.length}
                      </span>
                    </div>

                    <button 
                      onClick={handleNext}
                      disabled={currentStepIndex === nodes.length - 1}
                      className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-700 dark:text-slate-200"
                    >
                      <ArrowRight className="w-6 h-6" />
                    </button>
                </div>
              </Panel>

              {/* Recenter Button - Kept at Top Right */}
              <Panel position="top-right" className="m-4">
                  <button 
                    onClick={() => focusNode(currentStepIndex)}
                    className="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm text-xs text-slate-500 font-medium hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <Target className="w-4 h-4" /> Recenter
                  </button>
              </Panel>

          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </div>
  );
}