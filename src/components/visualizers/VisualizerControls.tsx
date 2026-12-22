"use client";

import { Play, Pause, RotateCcw, StepForward, StepBack, SkipForward } from 'lucide-react';

interface VisualizerControlsProps {
  isPlaying: boolean;
  isFinished: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onGoToEnd: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (speed: number) => void;
  speed: number;
  currentStep: number;
  totalSteps: number;
}

export default function VisualizerControls({
  isPlaying, isFinished, onPlayPause, onReset, onStepForward, onStepBack, onGoToEnd, onSeek, onSpeedChange, speed, currentStep, totalSteps
}: VisualizerControlsProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* --- FIX: Removed 'disabled' prop --- */}
      <input
        type="range"
        min="0"
        max={totalSteps > 0 ? totalSteps - 1 : 0}
        value={currentStep}
        onChange={(e) => onSeek(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
      />
      
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button onClick={onReset} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600">
          <RotateCcw />
        </button>
        {/* --- FIX: Removed 'disabled' prop --- */}
        <button onClick={onStepBack} disabled={currentStep === 0} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50">
          <StepBack />
        </button>
        <button onClick={onPlayPause} className="p-2 rounded-md bg-blue-500 text-white hover:bg-blue-600 w-12 h-12 flex items-center justify-center">
          {isPlaying ? <Pause size={28} /> : <Play size={28} />}
        </button>
        {/* --- FIX: Removed 'disabled' prop --- */}
        <button onClick={onStepForward} disabled={isFinished} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50">
          <StepForward />
        </button>
        <button onClick={onGoToEnd} disabled={isFinished} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50">
          <SkipForward />
        </button>
        <div className="flex items-center gap-2">
            <label htmlFor="speed" className="text-sm">Speed</label>
            <input type="range" id="speed" min="10" max="500" value={510 - speed} onChange={(e) => onSpeedChange(510 - parseInt(e.target.value))} />
        </div>
      </div>
    </div>
  );
}