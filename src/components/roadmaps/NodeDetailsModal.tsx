import { CheckCircle, Circle, ArrowRight, BookOpen, X } from 'lucide-react';
import { roadmapsData, RoadmapNode, Roadmap } from '@/lib/roadmaps-data';

// Helper function for badge colors
const getNodeColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 border-green-300 text-green-800 dark:bg-green-900/50 dark:border-green-700 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900/50 dark:border-yellow-700 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 border-red-300 text-red-800 dark:bg-red-900/50 dark:border-red-700 dark:text-red-300';
      default: return 'bg-gray-100 border-gray-300 text-gray-800 dark:bg-gray-700/50 dark:border-gray-600 dark:text-gray-300';
    }
};

interface NodeDetailsModalProps {
  node: RoadmapNode;
  onClose: () => void;
  completedNodes: Set<string>;
  onToggleComplete: (id: string) => void;
  roadmapKey: string;
}

export default function NodeDetailsModal({ node, onClose, completedNodes, onToggleComplete, roadmapKey }: NodeDetailsModalProps) {
    // Safely retrieve the roadmap, defaulting to frontend if key is invalid
    const roadmap = roadmapsData[roadmapKey as keyof typeof roadmapsData] || roadmapsData['frontend'];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{node.title}</h3>
                  <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide border ${getNodeColor(node.level)}`}>
                    {node.level}
                  </span>
                </div>
                <button 
                  onClick={onClose} 
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-8">
              
              {/* Description */}
              <div>
                <h4 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Description</h4>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{node.description}</p>
              </div>

              {/* Prerequisites */}
              {node.prerequisites && node.prerequisites.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Prerequisites</h4>
                  <div className="flex flex-wrap gap-2">
                    {node.prerequisites.map((prereqId: string) => {
                      const prereq = roadmap.nodes.find((n) => n.id === prereqId);
                      return prereq ? (
                        <span key={prereqId} className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 rounded-full text-sm font-medium">
                          {prereq.title}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Resources */}
              <div>
                <h4 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Learning Resources</h4>
                <div className="space-y-3">
                  {node.links && node.links.map((link, index) => (
                    <a 
                      key={index} 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {link.title}
                          </h5>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">External Resource</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transform group-hover:translate-x-1 transition-all" />
                    </a>
                  ))}
                  {(!node.links || node.links.length === 0) && (
                    <p className="text-gray-500 italic">No specific resources added yet.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl flex items-center justify-between gap-4">
              <button 
                onClick={() => onToggleComplete(node.id)} 
                className={`flex-1 flex items-center justify-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-sm ${
                  completedNodes.has(node.id) 
                    ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/25'
                }`}
              >
                {completedNodes.has(node.id) ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-5 h-5" />
                    <span>Mark as Complete</span>
                  </>
                )}
              </button>
              <button 
                onClick={onClose} 
                className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
    );
}