"use client";

import { useReducer, useEffect } from "react";
import { motion } from "framer-motion";
import { AnimationStep, getSelectionSortAnimations } from "@/lib/algorithms/sorting/selectionSort";
import VisualizerControls from "@/components/visualizers/VisualizerControls";

const parseArray = (input: string) => input.split(",").map((n) => parseInt(n.trim())).filter((n) => !isNaN(n));
const generateRandomArray = (size = 12) => Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);

interface State {
  array: number[];
  steps: AnimationStep[];
  currentStep: number;
  isPlaying: boolean;
  speed: number;
  customInput: string;
}

type Action =
  | { type: "PLAY_PAUSE" }
  | { type: "SET_SPEED"; payload: number }
  | { type: "STEP_FORWARD" }
  | { type: "STEP_BACK" }
  | { type: "RESET" }
  | { type: "START_SORT" }
  | { type: "SET_CUSTOM_INPUT"; payload: string }
  | { type: "UPDATE_STEP"; payload: number }
  | { type: "SEEK"; payload: number };

const initialState: State = {
  array: [],
  steps: [],
  currentStep: 0,
  isPlaying: false,
  speed: 250,
  customInput: "8, 3, 5, 1, 4, 2",
};

function visualizerReducer(state: State, action: Action): State {
  switch (action.type) {
    case "PLAY_PAUSE": return { ...state, isPlaying: !state.isPlaying };
    case "SET_SPEED": return { ...state, speed: action.payload };
    case "STEP_FORWARD": return { ...state, isPlaying: false, currentStep: Math.min(state.steps.length - 1, state.currentStep + 1) };
    case "STEP_BACK": return { ...state, isPlaying: false, currentStep: Math.max(0, state.currentStep - 1) };
    case "SET_CUSTOM_INPUT": return { ...state, customInput: action.payload };
    case "RESET": {
      const parsed = parseArray(state.customInput);
      const newArray = parsed.length > 0 ? parsed : generateRandomArray();
      return { ...state, array: newArray, steps: [], currentStep: 0, isPlaying: false };
    }
    case "START_SORT": {
      if (state.array.length === 0) return state;
      const newSteps = getSelectionSortAnimations([...state.array]);
      return { ...state, steps: newSteps, currentStep: 0, isPlaying: true };
    }
    case "UPDATE_STEP": return { ...state, currentStep: action.payload };
    case "SEEK": return { ...state, isPlaying: false, currentStep: action.payload };
    default: return state;
  }
}

const selectionSortPseudoCode = [
  "1. for i from 0 to n-2:",
  "2.   find index of minimum (minIndex)",
  "3.   if array[i] > array[minIndex]:",
  "4.     swap(array[i], array[minIndex])",
  "5. end",
];

export default function SelectionSortVisualizer() {
  const [state, dispatch] = useReducer(visualizerReducer, initialState);

  useEffect(() => { dispatch({ type: "RESET" }) }, []);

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

  const currentFrame = state.steps[state.currentStep];
  const currentArrayState = currentFrame?.array || state.array;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <div className="mb-4 flex flex-wrap gap-4 items-end">
            <div className='flex-grow'>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Array Input (comma-separated)</label>
                <input type="text" value={state.customInput} onChange={(e) => dispatch({ type: "SET_CUSTOM_INPUT", payload: e.target.value })} className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. 8,3,5,1" />
            </div>
            <button onClick={() => dispatch({ type: "RESET" })} className="px-4 py-2 bg-gray-500 text-white rounded-md">Generate</button>
            <button onClick={() => dispatch({ type: "START_SORT" })} className="px-4 py-2 bg-green-500 text-white rounded-md">Sort</button>
        </div>

        <div className="flex justify-center items-end gap-1 p-4 bg-gray-100 dark:bg-gray-900 rounded-md h-80">
          {currentArrayState.map((value) => {
            const index = currentArrayState.indexOf(value); // This is simplified; for duplicate values, a better key is needed
            let bgColor = "bg-gray-400 dark:bg-gray-500";
            if (currentFrame?.sorted?.includes(index)) bgColor = "bg-green-500";
            else if (currentFrame?.currentIndex === index) bgColor = "bg-purple-500";
            else if (currentFrame?.minimum === index) bgColor = "bg-blue-500";
            else if (currentFrame?.comparing === index) bgColor = "bg-yellow-500";

            return (
              <motion.div key={value} layout transition={{ type: "spring", stiffness: 300, damping: 25 }} className={`w-full rounded-t-sm ${bgColor} flex justify-center pt-2`} style={{ height: `${value}%` }}>
                <span className="text-xs text-black dark:text-white font-semibold">{value}</span>
              </motion.div>
            );
          })}
        </div>
        
        <div className="mt-4">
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

      <div className="flex flex-col gap-6">
        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <h3 className="font-bold text-lg mb-2">Pseudocode</h3>
          <pre className="text-sm">
            {selectionSortPseudoCode.map((line, index) => (
              <div key={index} className={`p-1 rounded ${currentFrame?.pseudoCodeLine === index + 1 ? "bg-blue-500/30" : ""}`}>
                {line}
              </div>
            ))}
          </pre>
        </div>
        
        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <h3 className="font-bold text-lg mb-2">Complexity Analysis</h3>
          <div className="text-sm space-y-2">
            <p><strong>Time Complexity:</strong> O(n<sup>2</sup>)</p>
            <p><strong>Space Complexity:</strong> O(1)</p>
          </div>
        </div>
      </div>
    </div>
  );
}