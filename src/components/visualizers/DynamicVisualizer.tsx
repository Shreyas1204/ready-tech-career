"use client";
import dynamic from 'next/dynamic';

const BubbleSortVisualizer = dynamic(() => import('@/components/visualizers/sorting/BubbleSortVisualizer'), { ssr: false });
const SelectionSortVisualizer = dynamic(() => import('@/components/visualizers/sorting/SelectionSortVisualizer'), { ssr: false });
const BSTVisualizer = dynamic(() => import('@/components/visualizers/trees/BSTVisualizer'), { ssr: false });
const AVLVisualizer = dynamic(() => import('@/components/visualizers/trees/AVLVisualizer'), { ssr: false });
const RedBlackTreeVisualizer = dynamic(() => import('@/components/visualizers/trees/RedBlackTreeVisualizer'), { ssr: false });
const LinkedListVisualizer = dynamic(() => import('@/components/visualizers/linear/LinkedListVisualizer'), { ssr: false });

export default function DynamicVisualizer({ slug }: { slug: string }) {
  switch (slug) {
    case 'bubble-sort': return <BubbleSortVisualizer />;
    case 'selection-sort': return <SelectionSortVisualizer />;
    case 'bst': return <BSTVisualizer />;
    case 'avl-tree': return <AVLVisualizer />;
    case 'red-black-tree': return <RedBlackTreeVisualizer />;
    case 'linked-list': return <LinkedListVisualizer />;
    default: return <p>Visualizer not found.</p>;
  }
}