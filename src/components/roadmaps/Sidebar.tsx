"use client";

import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Roadmap } from '@/lib/roadmaps-data';

interface SidebarProps {
  roadmaps: Record<string, Roadmap>;
  selectedRoadmap: string;
  setSelectedRoadmap: (key: string) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterLevel: string;
  setFilterLevel: (level: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ 
  roadmaps, 
  selectedRoadmap, 
  setSelectedRoadmap, 
  searchTerm, 
  setSearchTerm, 
  filterLevel, 
  setFilterLevel,
  isOpen,
  onClose
}: SidebarProps) {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            />
            
            {/* Sidebar Drawer */}
            <motion.div 
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              className="fixed top-0 left-0 h-full w-80 bg-black dark:bg-black shadow-2xl z-50 overflow-y-auto border-r border-gray-200 dark:border-gray-700"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Learning Paths</h2>
                  <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                {/* Filters */}
                 <div className="mb-8 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Search</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          type="text" 
                          value={searchTerm} 
                          onChange={(e) => setSearchTerm(e.target.value)} 
                          placeholder="Search topics..." 
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Level</label>
                      <select 
                        value={filterLevel} 
                        onChange={(e) => setFilterLevel(e.target.value)} 
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      >
                        <option value="all">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                {/* Roadmap List */}
                <div className="space-y-2">
                  {Object.entries(roadmaps).map(([key, roadmap]) => (
                    <button 
                      key={key} 
                      onClick={() => { setSelectedRoadmap(key); onClose(); }} 
                      className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 text-left ${selectedRoadmap === key ? `bg-gradient-to-r ${roadmap.color} text-white shadow-md` : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                    >
                      <div className="p-2 bg-white/20 rounded-lg">{roadmap.icon}</div>
                      <div>
                        <div className="font-semibold text-sm">{roadmap.title}</div>
                        <div className={`text-xs ${selectedRoadmap === key ? 'text-white/80' : 'text-gray-500'}`}>{roadmap.nodes.length} topics</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
}