"use client";

import { Handle, Position } from 'reactflow';
import { CheckCircle, Circle, ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

type RoadmapNodeData = {
  label: string;
  level: string;
  description?: string;
  isCompleted: boolean;
  resourceLink?: string;
  onToggle: () => void;
  onDetails: () => void;
};

const getNodeColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800';
      case 'intermediate': return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
      case 'advanced': return 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
      default: return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
};

const RoadmapNode = ({ data }: { data: RoadmapNodeData }) => {
  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`
        w-[300px] rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300
        bg-white dark:bg-slate-900 border-2 relative overflow-hidden group
        ${data.isCompleted 
            ? 'border-emerald-500 shadow-emerald-100 dark:shadow-emerald-900/20' 
            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
        }
      `}
      onClick={data.onDetails} // Clicking the card opens details
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-slate-400 dark:!bg-slate-600 !border-2 !border-white dark:!border-slate-900 !-top-1.5" />
      
      {/* Header with Title and Status */}
      <div className={`px-5 py-3 border-b ${data.isCompleted ? 'border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50'} flex justify-between items-center`}>
        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${getNodeColor(data.level)}`}>
            {data.level || 'Topic'}
        </span>
        
        {/* Toggle Button */}
        <button 
          onClick={(e) => {
            e.stopPropagation(); // Prevent opening details when clicking the tick
            data.onToggle();
          }}
          className="text-slate-300 dark:text-slate-600 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
        >
          {data.isCompleted ? (
              <CheckCircle className="text-emerald-500 w-6 h-6 fill-emerald-100 dark:fill-emerald-900/30" />
          ) : (
              <Circle className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2 leading-tight">
            {data.label}
        </h3>
        {data.description && (
            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {data.description}
            </p>
        )}
      </div>
      {/* Action Footer */} 
      <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex justify-between items-center group-hover:bg-slate-100/50 dark:group-hover:bg-slate-800/50 transition-colors">
         <span className="text-xs text-slate-400 font-medium">View Details</span>
         <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors transform group-hover:translate-x-1" />
      </div>

      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-slate-400 dark:!bg-slate-600 !border-2 !border-white dark:!border-slate-900 !-bottom-1.5" />
    </motion.div>
  );
};

export default RoadmapNode;