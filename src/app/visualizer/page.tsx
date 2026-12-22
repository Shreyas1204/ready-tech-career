"use client";
import Header from '@/components/Header';
import Link from 'next/link';

export default function VisualizerHub() {
  const visualizers = [
    // --- Existing Components ---
    { name: 'Bubble Sort', slug: 'bubble-sort', status: 'Interactive' },
    { name: 'Selection Sort', slug: 'selection-sort', status: 'Interactive' },
    { name: 'Binary Search Tree', slug: 'bst', status: 'Interactive' },
    { name: 'AVL Tree', slug: 'avl-tree', status: 'Interactive' },
    { name: 'Red-Black Tree', slug: 'red-black-tree', status: 'Interactive' },
    
    // --- Coming Soon Components ---

    { name: 'Linked List', slug: 'linked-list', status: 'Interactive' },

  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          Data Structure & Algorithm Visualizations
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visualizers.map(v => (
            <Link 
              key={v.slug} 
              href={`/visualizer/${v.slug}`} 
              // Make "Coming Soon" cards not interactive
              className={`block p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg transition-all ${
                v.status === 'Coming Soon' 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:shadow-xl hover:-translate-y-1'
              }`}
              // Prevent clicking on "Coming Soon" cards
              onClick={(e) => { if (v.status === 'Coming Soon') e.preventDefault(); }}
            >
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{v.name}</h2>
              <p className={`text-sm mt-2 ${
                v.status === 'Coming Soon' ? 'text-gray-500' : 'text-green-500'
              }`}>
                {v.status}
              </p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}