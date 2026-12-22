"use client";

import { useReducer, useEffect, memo } from "react";
import ReactFlow, { Node, Edge, MarkerType, ReactFlowProvider, Handle, Position, useReactFlow } from "reactflow";
import "reactflow/dist/style.css";
import VisualizerControls from "@/components/visualizers/VisualizerControls";
import { Trash2, PlusCircle, Search, GitCommit, RefreshCw } from "lucide-react";

// --- 1. Custom Node Component ---
interface LinkedListNodeData {
  label: string | number;
  isFound?: boolean;
  isSlowPointer?: boolean;
  isFastPointer?: boolean;
  isTraversing?: boolean;
  isHead?: boolean;
}

const LinkedListNode = memo(({ data }: { data: LinkedListNodeData }) => {
  // Color coding based on state
  let bgColor = "bg-white dark:bg-gray-800";
  let borderColor = "border-gray-900 dark:border-gray-400";
  let textColor = "text-gray-900 dark:text-gray-100";

  if (data.isFound) {
    bgColor = "bg-green-400 dark:bg-green-600";
    borderColor = "border-green-700";
    textColor = "text-white";
  } else if (data.isSlowPointer) {
    bgColor = "bg-yellow-300 dark:bg-yellow-600";
    textColor = "text-black dark:text-white";
  } else if (data.isFastPointer) {
    bgColor = "bg-orange-400 dark:bg-orange-600";
    textColor = "text-white";
  } else if (data.isTraversing) {
    bgColor = "bg-blue-200 dark:bg-blue-800";
  }

  return (
    <div className={`flex items-center ${bgColor} ${borderColor} border-2 rounded-lg shadow-md transition-all duration-300`}>
      <Handle type="target" position={Position.Left} className="opacity-0" />
      
      {/* Data Section */}
      <div className={`p-3 min-w-[50px] text-center font-bold text-xl ${textColor} border-r-2 ${borderColor}`}>
        {data.label}
      </div>
      
      {/* Pointer Section */}
      <div className="px-2 flex items-center justify-center bg-gray-100 dark:bg-gray-700 h-full rounded-r-md">
        <div className="w-2 h-2 bg-black dark:bg-white rounded-full"></div>
      </div>

      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {/* Labels for Algorithms (Head/Slow/Fast) */}
      <div className="absolute -top-6 left-0 right-0 flex justify-center gap-1 text-xs font-bold text-gray-600 dark:text-gray-300">
         {data.isHead && <span>HEAD</span>}
         {data.isSlowPointer && <span className="text-yellow-600 dark:text-yellow-400">S</span>}
         {data.isFastPointer && <span className="text-orange-600 dark:text-orange-400">F</span>}
      </div>
    </div>
  );
});
LinkedListNode.displayName = 'LinkedListNode';

const nodeTypes = { linkedListNode: LinkedListNode };

// --- 2. Logic & Animation Generation ---
type NodeState = {
    isTraversing?: boolean;
    isFound?: boolean;
    isHead?: boolean;
    isSlowPointer?: boolean;
    isFastPointer?: boolean;
};

type AnimationStep = {
  nodes: Node[];
  edges: Edge[];
  message: string;
};

class LinkedListLogic {
  list: number[] = [];
  
  constructor(initial: number[] = []) {
    this.list = [...initial];
  }

  // Helper to generate the visualization snapshot
  getSnapshot(message: string, highlightIdx: number = -1, extras: Record<number, NodeState> = {}): AnimationStep {
    const nodes: Node[] = this.list.map((val, index) => ({
      id: index.toString(),
      type: 'linkedListNode',
      position: { x: index * 160, y: 100 },
      data: { 
        label: val, 
        isHead: index === 0,
        isTraversing: index === highlightIdx,
        isFound: extras[index]?.isFound,
        isSlowPointer: extras[index]?.isSlowPointer,
        isFastPointer: extras[index]?.isFastPointer,
      },
    }));

    const EDGE_COLOR = '#6366f1'; // Indigo-500

    const edges: Edge[] = this.list.slice(0, -1).map((_, index) => ({
      id: `e${index}-${index + 1}`,
      source: index.toString(),
      target: (index + 1).toString(),
      type: 'straight',
      markerEnd: { type: MarkerType.ArrowClosed, color: EDGE_COLOR },
      style: { strokeWidth: 3, stroke: EDGE_COLOR },
      animated: index === highlightIdx
    }));

    return { nodes, edges, message };
  }

  // --- OPERATIONS ---

  generateInsertSteps(val: number, index: number): AnimationStep[] {
    const steps: AnimationStep[] = [];
    
    if (index < 0 || index > this.list.length) {
        return [this.getSnapshot(`Error: Index ${index} is out of bounds`)];
    }

    steps.push(this.getSnapshot(`Start: Insert ${val} at index ${index}`));

    for (let i = 0; i < index; i++) {
      steps.push(this.getSnapshot(`Traversing to find insertion point...`, i));
    }

    this.list.splice(index, 0, val);
    steps.push(this.getSnapshot(`Inserted ${val} at index ${index}`, -1, { [index]: { isFound: true } }));
    
    return steps;
  }

  generateDeleteSteps(index: number): AnimationStep[] {
    const steps: AnimationStep[] = [];
    if (index < 0 || index >= this.list.length) return [this.getSnapshot("Error: Index out of bounds")];

    steps.push(this.getSnapshot(`Start: Delete node at index ${index}`));
    
    for (let i = 0; i < index; i++) {
        steps.push(this.getSnapshot(`Traversing...`, i));
    }
    
    steps.push(this.getSnapshot(`Found node to delete. Updating pointers...`, -1, { [index]: { isTraversing: true } }));

    this.list.splice(index, 1);
    steps.push(this.getSnapshot(`Node deleted. List re-linked.`));
    return steps;
  }

  generateSearchSteps(val: number): AnimationStep[] {
    const steps: AnimationStep[] = [];
    steps.push(this.getSnapshot(`Searching for value ${val}`));
    
    let found = false;
    for (let i = 0; i < this.list.length; i++) {
        steps.push(this.getSnapshot(`Checking index ${i}: Is ${this.list[i]} == ${val}?`, i));
        
        if (this.list[i] === val) {
            steps.push(this.getSnapshot(`Found value ${val} at index ${i}!`, -1, { [i]: { isFound: true } }));
            found = true;
            break;
        }
    }
    if (!found) steps.push(this.getSnapshot(`Value ${val} not found.`));
    return steps;
  }

  generateReverseSteps(): AnimationStep[] {
    const steps: AnimationStep[] = [];
    steps.push(this.getSnapshot("Start: Reversing the Linked List"));

    let left = 0;
    let right = this.list.length - 1;

    while(left < right) {
        steps.push(this.getSnapshot(`Swapping indices ${left} and ${right}...`, -1, { 
            [left]: { isTraversing: true }, 
            [right]: { isTraversing: true } 
        }));

        const temp = this.list[left];
        this.list[left] = this.list[right];
        this.list[right] = temp;

        steps.push(this.getSnapshot(`Swapped. Moving pointers inward.`, -1, { 
            [left]: { isFound: true }, 
            [right]: { isFound: true } 
        }));

        left++;
        right--;
    }

    steps.push(this.getSnapshot("List Reversed Successfully."));
    return steps;
  }

  generateMiddleSteps(): AnimationStep[] {
      const steps: AnimationStep[] = [];
      steps.push(this.getSnapshot("Start: Find Middle Node (Tortoise & Hare Approach)"));

      let slow = 0;
      let fast = 0;

      while(fast < this.list.length && fast + 1 < this.list.length) {
          steps.push(this.getSnapshot(`Slow at ${slow}, Fast at ${fast}`, -1, {
              [slow]: { isSlowPointer: true },
              [fast]: { isFastPointer: true }
          }));

          slow += 1;
          fast += 2;

          steps.push(this.getSnapshot(`Moving: Slow +1 (${slow}), Fast +2 (${fast})`, -1, {
            [slow]: { isSlowPointer: true },
            [fast]: { isFastPointer: true }
        }));
      }

      const displayFast = Math.min(fast, this.list.length - 1);
      
      steps.push(this.getSnapshot(`Algorithm finished. Middle is at index ${slow}`, -1, {
          [slow]: { isFound: true, isSlowPointer: true },
          [displayFast]: { isFastPointer: true }
      }));

      return steps;
  }
}

// --- 3. Reducer ---
interface State {
  logic: LinkedListLogic;
  steps: AnimationStep[];
  currentStep: number;
  isPlaying: boolean;
  inputVal: string;
  inputIndex: string;
  speed: number;
}

const initialState: State = {
  logic: new LinkedListLogic([10, 20, 30, 40, 50]),
  steps: [],
  currentStep: 0,
  isPlaying: false,
  inputVal: '60',
  inputIndex: '0',
  speed: 800,
};

type Action =
  | { type: 'PLAY_PAUSE' }
  | { type: 'SET_INPUT_VAL'; payload: string }
  | { type: 'SET_INPUT_INDEX'; payload: string }
  | { type: 'SET_SPEED'; payload: number }
  | { type: 'UPDATE_STEP'; payload: number }
  | { type: 'STEP_FORWARD' }
  | { type: 'STEP_BACK' }
  | { type: 'SEEK'; payload: number }
  | { type: 'INSERT' }
  | { type: 'INSERT_HEAD' }
  | { type: 'INSERT_TAIL' }
  | { type: 'DELETE' }
  | { type: 'DELETE_HEAD' }
  | { type: 'DELETE_TAIL' }
  | { type: 'SEARCH' }
  | { type: 'REVERSE' }
  | { type: 'FIND_MIDDLE' }
  | { type: 'RESET' };

function reducer(state: State, action: Action): State {
  const startAnim = (newLogic: LinkedListLogic, steps: AnimationStep[]) => ({
      ...state, logic: newLogic, steps, currentStep: 0, isPlaying: true
  });

  switch (action.type) {
    case 'PLAY_PAUSE': return { ...state, isPlaying: !state.isPlaying };
    case 'SET_INPUT_VAL': return { ...state, inputVal: action.payload };
    case 'SET_INPUT_INDEX': return { ...state, inputIndex: action.payload };
    case 'SET_SPEED': return { ...state, speed: action.payload };
    case 'UPDATE_STEP': return { ...state, currentStep: action.payload };
    case 'STEP_FORWARD': return { ...state, isPlaying: false, currentStep: Math.min(state.steps.length - 1, state.currentStep + 1) };
    case 'STEP_BACK': return { ...state, isPlaying: false, currentStep: Math.max(0, state.currentStep - 1) };
    case 'SEEK': return { ...state, isPlaying: false, currentStep: action.payload };
    
    case 'INSERT': {
      const val = parseInt(state.inputVal);
      const idx = parseInt(state.inputIndex);
      if (isNaN(val) || isNaN(idx)) return state;
      const logic = new LinkedListLogic(state.logic.list);
      return startAnim(logic, logic.generateInsertSteps(val, idx));
    }
    case 'INSERT_HEAD': {
        const val = parseInt(state.inputVal);
        if (isNaN(val)) return state;
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateInsertSteps(val, 0));
    }
    case 'INSERT_TAIL': {
        const val = parseInt(state.inputVal);
        if (isNaN(val)) return state;
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateInsertSteps(val, logic.list.length));
    }

    case 'DELETE': {
        const idx = parseInt(state.inputIndex);
        if(isNaN(idx)) return state;
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateDeleteSteps(idx));
    }
    case 'DELETE_HEAD': {
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateDeleteSteps(0));
    }
    case 'DELETE_TAIL': {
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateDeleteSteps(logic.list.length - 1));
    }

    case 'SEARCH': {
        const val = parseInt(state.inputVal);
        if(isNaN(val)) return state;
        return startAnim(state.logic, state.logic.generateSearchSteps(val));
    }

    case 'REVERSE': {
        const logic = new LinkedListLogic(state.logic.list);
        return startAnim(logic, logic.generateReverseSteps());
    }

    case 'FIND_MIDDLE': {
        return startAnim(state.logic, state.logic.generateMiddleSteps());
    }

    case 'RESET': 
      const defaultLogic = new LinkedListLogic([10, 20, 30, 40, 50]);
      return { ...initialState, logic: defaultLogic, steps: [defaultLogic.getSnapshot('Reset')] };
      
    default: return state;
  }
}

// Auto-fitter component
const FlowViewAdjuster = ({ nodes }: { nodes: Node[] }) => {
    const { fitView } = useReactFlow();
    useEffect(() => { setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 50); }, [nodes, fitView]);
    return null;
};


// --- 4. Main Component ---
export default function LinkedListVisualizer() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => { dispatch({ type: 'RESET' }); }, []);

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

  const { nodes, edges, message } = state.steps[state.currentStep] || { nodes: [], edges: [], message: '' };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Controls Area - Aesthetic Upgrade */}
      <div className="p-6 bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 transition-all duration-300">
        
        {/* Top Row: Inputs */}
        <div className="flex flex-wrap gap-8 items-center mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
            <div className="flex gap-4 items-center">
                <div className="relative group">
                    <label className="absolute -top-2 left-3 bg-white dark:bg-gray-900 px-1 text-[10px] font-bold uppercase tracking-wider text-blue-500">Value</label>
                    <input 
                        type="number" 
                        value={state.inputVal} 
                        onChange={(e) => dispatch({ type: 'SET_INPUT_VAL', payload: e.target.value })} 
                        className="w-24 px-4 py-2 bg-transparent text-gray-900 dark:text-white rounded-xl border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 outline-none transition-all font-mono text-lg"
                        placeholder="10"
                    />
                </div>
                <div className="relative group">
                    <label className="absolute -top-2 left-3 bg-white dark:bg-gray-900 px-1 text-[10px] font-bold uppercase tracking-wider text-purple-500">Index</label>
                    <input 
                        type="number" 
                        value={state.inputIndex} 
                        onChange={(e) => dispatch({ type: 'SET_INPUT_INDEX', payload: e.target.value })} 
                        className="w-24 px-4 py-2 bg-transparent text-gray-900 dark:text-white rounded-xl border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 outline-none transition-all font-mono text-lg"
                        placeholder="0"
                    />
                </div>
            </div>
        </div>

        {/* Bottom Row: Action Buttons */}
        <div className="flex flex-wrap gap-x-8 gap-y-4">
            
            {/* Modification Group */}
            <div className="flex flex-col gap-3">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Modification</span>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => dispatch({ type: 'INSERT_HEAD' })} className="btn-pill bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                        Add Head
                    </button>
                    <button onClick={() => dispatch({ type: 'INSERT_TAIL' })} className="btn-pill bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                        Add Tail
                    </button>
                    <button onClick={() => dispatch({ type: 'INSERT' })} className="btn-pill bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 border-none">
                        <PlusCircle size={18} /> Insert at Idx
                    </button>
                    <button onClick={() => dispatch({ type: 'DELETE' })} className="btn-pill bg-white text-red-500 border-2 border-red-100 hover:bg-red-50 hover:border-red-200 dark:bg-gray-800 dark:text-red-400 dark:border-red-900/50 dark:hover:bg-red-900/20">
                        <Trash2 size={18} /> Delete
                    </button>
                </div>
            </div>

            {/* Separator */}
            <div className="hidden lg:block w-px bg-gray-200 dark:bg-gray-800 my-1"></div>

            {/* Analysis Group */}
            <div className="flex flex-col gap-3">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Analysis</span>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => dispatch({ type: 'SEARCH' })} className="btn-pill bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800">
                        <Search size={16} /> Search
                    </button>
                    <button onClick={() => dispatch({ type: 'REVERSE' })} className="btn-pill bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800">
                        <RefreshCw size={16} /> Reverse
                    </button>
                    <button onClick={() => dispatch({ type: 'FIND_MIDDLE' })} className="btn-pill bg-teal-50 text-teal-600 hover:bg-teal-100 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800">
                        <GitCommit size={16} /> Find Mid
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Visualization Canvas */}
      <div className="h-[450px] border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-950 relative overflow-hidden shadow-inner">
        <div className="absolute top-4 left-4 z-10 max-w-md">
            <p className="font-medium bg-white/90 dark:bg-gray-900/90 px-4 py-2 rounded-lg shadow-sm text-sm backdrop-blur-sm border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-100 animate-in fade-in slide-in-from-top-2">
                {message || "Ready to visualize..."}
            </p>
        </div>
        
        <ReactFlowProvider>
            <ReactFlow 
                nodes={nodes} 
                edges={edges} 
                nodeTypes={nodeTypes} 
                nodesDraggable={false}
                nodesConnectable={false}
                zoomOnDoubleClick={false}
                fitView
                className="bg-gray-50 dark:bg-gray-950"
            >
                 <FlowViewAdjuster nodes={nodes} />
            </ReactFlow>
        </ReactFlowProvider>
      </div>

      <VisualizerControls 
         isPlaying={state.isPlaying}
         isFinished={state.currentStep === state.steps.length - 1}
         onPlayPause={() => dispatch({ type: 'PLAY_PAUSE' })}
         onReset={() => dispatch({ type: 'RESET' })}
         onStepForward={() => dispatch({ type: 'STEP_FORWARD' })}
         onStepBack={() => dispatch({ type: 'STEP_BACK' })}
         onGoToEnd={() => dispatch({ type: 'SEEK', payload: state.steps.length - 1 })}
         onSeek={(s) => dispatch({ type: 'SEEK', payload: s })}
         onSpeedChange={(s) => dispatch({ type: 'SET_SPEED', payload: s })}
         speed={state.speed}
         currentStep={state.currentStep}
         totalSteps={state.steps.length}
      />

      <style jsx>{`
        .btn-pill {
            @apply px-5 py-2.5 rounded-full font-semibold text-sm flex items-center gap-2 transition-all duration-200 active:scale-95;
        }
      `}</style>
    </div>
  );
}