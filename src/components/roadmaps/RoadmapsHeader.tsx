import { BookOpen, RotateCcw } from 'lucide-react';
import React from 'react';

// Define explicit types
interface RoadmapsHeaderProps {
  completedCount: number;
  totalCount: number;
  onReset: () => void;
  roadmapTitle: string;
  roadmapDescription: string;
  roadmapIcon: React.ReactNode;
  roadmapColor: string;
}

export default function RoadmapsHeader({ 
  completedCount, 
  totalCount, 
  onReset,
  roadmapTitle,
  roadmapDescription,
  roadmapIcon,
  roadmapColor
}: RoadmapsHeaderProps) {
  
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800 pt-24 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className={`bg-gradient-to-r ${roadmapColor} p-3 rounded-xl shadow-lg`}>
              {roadmapIcon}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {roadmapTitle}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{roadmapDescription}</p>
            </div>
          </div>
          <div className="flex items-center gap-6 bg-gray-50 dark:bg-gray-800 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase font-semibold">Progress</p>
              <p className="font-bold text-xl text-blue-600 dark:text-blue-400">{progress}%</p>
            </div>
            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase font-semibold">Completed</p>
              <p className="font-bold text-xl text-green-500">{completedCount}/{totalCount}</p>
            </div>
            <button 
              onClick={onReset} 
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" 
              title="Reset Progress"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}