"use client";

import { useReducer, useEffect, useRef } from "react";
import ReactFlow, { Node, Edge, useReactFlow, ReactFlowProvider } from "reactflow";
import "reactflow/dist/style.css";
import { BinarySearchTree, AnimationStep } from "@/lib/algorithms/trees/bst";
import VisualizerControls from "@/components/visualizers/VisualizerControls";
import * as htmlToImage from "html-to-image";
import download from "downloadjs";

interface State {
  tree: BinarySearchTree;
  steps: AnimationStep[];
  currentStep: number;
  isPlaying: boolean;
  arrayInput: string;
  deleteInput: string;
  speed: number;
  traversalResult: number[];
  traversalMethod: string;
}

type Action =
  | { type: "PLAY_PAUSE" }
  | { type: "SET_ARRAY_INPUT"; payload: string }
  | { type: "SET_DELETE_INPUT"; payload: string }
  | { type: "SET_STEPS"; payload: AnimationStep[] }
  | { type: "GENERATE_TREE" }
  | { type: "DELETE_NODE" }
  | { type: "UPDATE_STEP"; payload: number }
  | { type: "RESET" }
  | { type: "SEEK"; payload: number }
  | { type: "SET_SPEED"; payload: number }
  | { type: "STEP_FORWARD" }
  | { type: "STEP_BACK" }
  | { type: "SET_TRAVERSAL_RESULT"; payload: { result: number[]; method: string } };

const initialState: State = {
  tree: new BinarySearchTree(),
  steps: [],
  currentStep: 0,
  isPlaying: false,
  arrayInput: "48,20,75,3,24,54,90,18,45,60,95",
  deleteInput: "",
  speed: 700,
  traversalResult: [],
  traversalMethod: "",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "PLAY_PAUSE":
      return { ...state, isPlaying: !state.isPlaying };
    case "SET_ARRAY_INPUT":
      return { ...state, arrayInput: action.payload };
    case "SET_DELETE_INPUT":
      return { ...state, deleteInput: action.payload };
    case "SET_STEPS":
      return {
        ...state,
        steps: action.payload,
        currentStep: 0,
        isPlaying: true,
        traversalResult: [],
        traversalMethod: "",
      };
    case "GENERATE_TREE": {
      const keys = state.arrayInput
        .split(",")
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n));
      const newTree = new BinarySearchTree();
      const animations = newTree.insertFromArray(keys);
      return {
        ...state,
        tree: newTree,
        steps: animations,
        currentStep: 0,
        isPlaying: true,
        traversalResult: [],
        traversalMethod: "",
      };
    }
    case "DELETE_NODE": {
      const key = parseInt(state.deleteInput);
      if (isNaN(key)) return state;
      const animations = state.tree.delete(key);
      return {
        ...state,
        steps: animations,
        currentStep: 0,
        isPlaying: true,
        deleteInput: "",
        traversalResult: [],
        traversalMethod: "",
      };
    }
    case "RESET": {
      const newTree = new BinarySearchTree();
      const keys = initialState.arrayInput
        .split(",")
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n));
      newTree.insertFromArray(keys);
      return {
        ...initialState,
        tree: newTree,
        steps: [newTree.createAnimationStep({})],
      };
    }
    case "UPDATE_STEP":
      return { ...state, currentStep: action.payload };
    case "SEEK":
      return { ...state, isPlaying: false, currentStep: action.payload };
    case "SET_SPEED":
      return { ...state, speed: action.payload };
    case "STEP_FORWARD":
      return {
        ...state,
        isPlaying: false,
        currentStep: Math.min(state.steps.length - 1, state.currentStep + 1),
      };
    case "STEP_BACK":
      return {
        ...state,
        isPlaying: false,
        currentStep: Math.max(0, state.currentStep - 1),
      };
    case "SET_TRAVERSAL_RESULT":
      return {
        ...state,
        traversalResult: action.payload.result,
        traversalMethod: action.payload.method,
      };
    default:
      return state;
  }
}

const useFitViewOnChanges = (nodes: Node[], edges: Edge[]) => {
  const { fitView } = useReactFlow();
  useEffect(() => {
    if (nodes.length > 0) {
      setTimeout(() => fitView({ padding: 0.1, duration: 300 }), 50);
    }
  }, [nodes, edges, fitView]);
};

export default function BSTVisualizer() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch({ type: "GENERATE_TREE" });
  }, []);

  useEffect(() => {
    if (state.isPlaying && state.currentStep < state.steps.length - 1) {
      const timer = setTimeout(() => {
        dispatch({ type: "UPDATE_STEP", payload: state.currentStep + 1 });
      }, state.speed);
      return () => clearTimeout(timer);
    } else if (state.currentStep >= state.steps.length - 1 && state.isPlaying) {
      dispatch({ type: "PLAY_PAUSE" });
    }
  }, [state.currentStep, state.isPlaying, state.steps.length, state.speed]);

  const handleTraversal = (type: "in" | "pre" | "post") => {
    let animations, result;
    if (type === "in") {
      animations = state.tree.inOrderTraversal();
      result = state.tree.getInOrder();
    } else if (type === "pre") {
      animations = state.tree.preOrderTraversal();
      result = state.tree.getPreOrder();
    } else {
      animations = state.tree.postOrderTraversal();
      result = state.tree.getPostOrder();
    }
    dispatch({ type: "SET_STEPS", payload: animations });
    dispatch({
      type: "SET_TRAVERSAL_RESULT",
      payload: {
        result,
        method:
          type.charAt(0).toUpperCase() + type.slice(1) + "-order Traversal",
      },
    });
  };

  const handleScreenshot = async () => {
    if (reactFlowWrapper.current) {
      const dataUrl = await htmlToImage.toPng(reactFlowWrapper.current);
      download(dataUrl, "bst-visualization.png");
    }
  };

  const currentFrame = state.steps[state.currentStep];
  const { nodes, edges } = currentFrame || state.steps[0] || { nodes: [], edges: [] };

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-wrap gap-4 justify-center items-end">
        <div className="flex-grow">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Array Input (comma-separated)
          </label>
          <input
            type="text"
            value={state.arrayInput}
            onChange={(e) =>
              dispatch({ type: "SET_ARRAY_INPUT", payload: e.target.value })
            }
            className="mt-1 block w-full px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-md"
          />
        </div>
        <button
          onClick={() => dispatch({ type: "GENERATE_TREE" })}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          Generate Tree
        </button>

        <div className="flex items-end gap-2">
          <input
            type="number"
            value={state.deleteInput}
            onChange={(e) =>
              dispatch({ type: "SET_DELETE_INPUT", payload: e.target.value })
            }
            className="w-28 px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-md"
            placeholder="Node"
          />
          <button
            onClick={() => dispatch({ type: "DELETE_NODE" })}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Delete
          </button>
        </div>

        <button
          onClick={() => handleTraversal("in")}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
        >
          In-order
        </button>
        <button
          onClick={() => handleTraversal("pre")}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
        >
          Pre-order
        </button>
        <button
          onClick={() => handleTraversal("post")}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
        >
          Post-order
        </button>

        <button
          onClick={handleScreenshot}
          className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600"
        >
          Screenshot
        </button>
      </div>

      {/* Tree Canvas */}
      <div
        className="w-full h-[600px] bg-white dark:bg-gray-100 rounded-lg shadow-lg relative"
        ref={reactFlowWrapper}
      >
        <ReactFlowProvider>
          <MyReactFlowInstance nodes={nodes} edges={edges} />
        </ReactFlowProvider>

        {state.traversalResult.length > 0 && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 p-3 bg-gray-900/80 text-white rounded-lg shadow-xl text-center">
            <p className="font-mono text-sm">{state.traversalMethod}:</p>
            <p className="font-mono text-lg font-bold tracking-wider">
              {state.traversalResult.join(" → ")}
            </p>
          </div>
        )}
      </div>

      {/* Visualizer Controls */}
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <VisualizerControls
          isPlaying={state.isPlaying}
          isFinished={state.currentStep === state.steps.length - 1}
          onPlayPause={() => dispatch({ type: "PLAY_PAUSE" })}
          onReset={() => dispatch({ type: "RESET" })}
          onStepForward={() => dispatch({ type: "STEP_FORWARD" })}
          onStepBack={() => dispatch({ type: "STEP_BACK" })}
          onGoToEnd={() =>
            dispatch({ type: "SEEK", payload: state.steps.length - 1 })
          }
          onSeek={(step) => dispatch({ type: "SEEK", payload: step })}
          onSpeedChange={(newSpeed) =>
            dispatch({ type: "SET_SPEED", payload: newSpeed })
          }
          speed={state.speed}
          currentStep={state.currentStep}
          totalSteps={state.steps.length}
        />
      </div>
    </div>
  );
}

const MyReactFlowInstance = ({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) => {
  useFitViewOnChanges(nodes, edges);
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      fitView
      nodesDraggable={false}
      nodesConnectable={false}
      panOnDrag={false}
      zoomOnScroll={false}
      zoomOnDoubleClick={false}
      proOptions={{ hideAttribution: true }}
      zoomActivationKeyCode={null}
      panActivationKeyCode={null}
      selectionOnDrag={false}
      className="bg-gray-100 [&_.react-flow__handle]:hidden"  // 👈 hide handles with Tailwind
    />
  );
};
