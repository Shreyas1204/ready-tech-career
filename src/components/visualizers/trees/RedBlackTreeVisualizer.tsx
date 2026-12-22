"use client";

import { useReducer, useEffect, useRef, memo } from "react";
import ReactFlow, { Node, Edge, useReactFlow, ReactFlowProvider } from "reactflow";
import "reactflow/dist/style.css";
import { RedBlackTree, AnimationStep } from "@/lib/algorithms/trees/rbt";
import VisualizerControls from "@/components/visualizers/VisualizerControls";
import * as htmlToImage from "html-to-image";
import download from "downloadjs";

const CustomRBTNode = memo(({ data }: { data: { label: string | number; color?: string; isDoubleBlack?: boolean } }) => {
  const colorClass = data.isDoubleBlack ? 'bg-gray-700' : (data.color === 'RED' ? 'bg-red-500' : 'bg-black');
  const shapeClass = data.isDoubleBlack ? 'rounded-md' : 'rounded-full';
  return (
    <div className={`flex items-center justify-center w-14 h-14 ${shapeClass} ${colorClass} text-white font-bold shadow-lg`}>
      {data.label}
    </div>
  );
});
CustomRBTNode.displayName = 'CustomRBTNode';
const nodeTypes = { rbtNode: CustomRBTNode };

const FlowInstance = ({ nodes, edges }: { nodes: Node[], edges: Edge[] }) => {
    const { fitView } = useReactFlow();
    useEffect(() => {
        setTimeout(() => fitView({ padding: 0.2, duration: 300 }), 50);
    }, [nodes, edges, fitView]);
    return <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} proOptions={{ hideAttribution: true }} className="bg-white" />;
}

interface State {
  tree: RedBlackTree;
  steps: AnimationStep[];
  currentStep: number;
  isPlaying: boolean;
  arrayInput: string;
  deleteInput: string;
  speed: number;
  messageLog: string[];
}
type Action = 
  | { type: 'PLAY_PAUSE' }
  | { type: 'SET_ARRAY_INPUT'; payload: string }
  | { type: 'SET_DELETE_INPUT'; payload: string }
  | { type: 'SET_STEPS'; payload: AnimationStep[] }
  | { type: 'GENERATE_TREE' }
  | { type: 'DELETE_NODE' }
  | { type: 'UPDATE_STEP'; payload: number }
  | { type: 'RESET' }
  | { type: 'SEEK'; payload: number }
  | { type: 'SET_SPEED'; payload: number }
  | { type: 'STEP_FORWARD' }
  | { type: 'STEP_BACK' };

const initialState: State = {
  tree: new RedBlackTree(),
  steps: [],
  currentStep: 0,
  isPlaying: false,
  arrayInput: '10,85,15,70,20,60,30,50,65,80,90,40,5,95',
  deleteInput: '',
  speed: 900,
  messageLog: [],
};

const buildLogUpTo = (steps: AnimationStep[], stepIndex: number): string[] => {
    const log: string[] = [];
    for (let i = 0; i <= stepIndex; i++) {
        const message = steps[i]?.message;
        if (message && log[log.length - 1] !== message) {
            log.push(message);
        }
    }
    return log;
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'PLAY_PAUSE': return { ...state, isPlaying: !state.isPlaying };
    case 'SET_ARRAY_INPUT': return { ...state, arrayInput: action.payload };
    case 'SET_DELETE_INPUT': return { ...state, deleteInput: action.payload };
    case 'SET_STEPS': {
      const initialLog = buildLogUpTo(action.payload, 0);
      return { ...state, steps: action.payload, currentStep: 0, isPlaying: true, messageLog: initialLog };
    }
    case 'GENERATE_TREE': {
      const keys = state.arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      const newTree = new RedBlackTree();
      const animations = newTree.insertFromArray(keys);
      const initialLog = buildLogUpTo(animations, 0);
      return { ...state, tree: newTree, steps: animations, currentStep: 0, isPlaying: true, messageLog: initialLog };
    }
    case 'DELETE_NODE': {
        const key = parseInt(state.deleteInput);
        if(isNaN(key)) return state;
        const animations = state.tree.delete(key);
        const initialLog = buildLogUpTo(animations, 0);
        return { ...state, steps: animations, currentStep: 0, isPlaying: true, deleteInput: '', messageLog: initialLog };
    }
    case 'RESET': {
        const newTree = new RedBlackTree();
        const keys = initialState.arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
        newTree.insertFromArray(keys);
        return { ...initialState, tree: newTree, steps: [newTree.createAnimationStep({ message: 'Tree Reset' })], messageLog: ['Tree Reset'] };
    }
    case 'UPDATE_STEP': {
        const newLog = buildLogUpTo(state.steps, action.payload);
        return { ...state, currentStep: action.payload, messageLog: newLog };
    }
    case 'SEEK': {
        const newLog = buildLogUpTo(state.steps, action.payload);
        return { ...state, isPlaying: false, currentStep: action.payload, messageLog: newLog };
    }
    case 'SET_SPEED': return { ...state, speed: action.payload };
    case 'STEP_FORWARD': {
        const newStep = Math.min(state.steps.length - 1, state.currentStep + 1);
        const newLog = buildLogUpTo(state.steps, newStep);
        return { ...state, isPlaying: false, currentStep: newStep, messageLog: newLog };
    }
    case 'STEP_BACK': {
        const newStep = Math.max(0, state.currentStep - 1);
        const newLog = buildLogUpTo(state.steps, newStep);
        return { ...state, isPlaying: false, currentStep: newStep, messageLog: newLog };
    }
    default: return state;
  }
}

export default function RedBlackTreeVisualizer() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const visualizerRef = useRef<HTMLDivElement>(null);

 
  useEffect(() => {
    if (state.isPlaying && state.currentStep < state.steps.length - 1) {
      const timer = setTimeout(() => {
        dispatch({ type: 'UPDATE_STEP', payload: state.currentStep + 1 });
      }, state.speed);
      return () => clearTimeout(timer);
    } else if (state.currentStep >= state.steps.length - 1 && state.isPlaying) {
      dispatch({ type: 'PLAY_PAUSE' });
    }
  }, [state.currentStep, state.isPlaying, state.steps.length, state.speed]);
  
  const handleScreenshot = () => {
    if (visualizerRef.current) {
      htmlToImage.toPng(visualizerRef.current, { backgroundColor: '#FFFFFF' })
        .then((dataUrl) => {
          download(dataUrl, 'rbt-visualization.png');
        });
    }
  };

  const { nodes, edges } = state.steps[state.currentStep] || { nodes: [], edges: [] };

  return (
    <div className="flex flex-col gap-4">
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-wrap gap-4 justify-center items-end">
        <div className="flex-grow">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Array Input (comma-separated)</label>
          <input type="text" value={state.arrayInput} onChange={(e) => dispatch({ type: 'SET_ARRAY_INPUT', payload: e.target.value })} className="mt-1 block w-full px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-md"/>
        </div>
        <button onClick={() => dispatch({ type: 'GENERATE_TREE' })} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Generate Tree</button>
        <div className="flex items-end gap-2">
            <input type="number" value={state.deleteInput} onChange={(e) => dispatch({ type: 'SET_DELETE_INPUT', payload: e.target.value })} className="w-28 px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-md" placeholder="Node"/>
            <button onClick={() => dispatch({ type: 'DELETE_NODE' })} className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">Delete</button>
        </div>
        <button onClick={handleScreenshot} className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600">Screenshot</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 w-full rounded-lg shadow-lg relative overflow-hidden" ref={visualizerRef}>
          <div className="w-full h-[600px]">
            <ReactFlowProvider>
              <FlowInstance nodes={nodes} edges={edges} />
            </ReactFlowProvider>
          </div>
        </div>
        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <h3 className="font-bold text-lg mb-2">Operations Log</h3>
          <div className="font-mono text-sm h-96 overflow-y-auto space-y-1">
            {state.messageLog.map((msg, index) => (
                <p key={index} className="p-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">{msg}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <VisualizerControls 
          isPlaying={state.isPlaying}
          isFinished={state.currentStep === state.steps.length - 1}
          onPlayPause={() => dispatch({ type: 'PLAY_PAUSE' })}
          onReset={() => dispatch({ type: 'RESET' })}
          onStepForward={() => dispatch({ type: 'STEP_FORWARD' })}
          onStepBack={() => dispatch({ type: 'STEP_BACK' })}
          onGoToEnd={() => dispatch({ type: 'SEEK', payload: state.steps.length - 1 })}
          onSeek={(step) => dispatch({ type: 'SEEK', payload: step })}
          onSpeedChange={(newSpeed) => dispatch({ type: 'SET_SPEED', payload: newSpeed })}
          speed={state.speed}
          currentStep={state.currentStep}
          totalSteps={state.steps.length}
        />
       </div>
    </div>
  );
}