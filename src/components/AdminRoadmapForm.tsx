"use client";

import { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';

// Define the shape of a node in our form state
export interface FormNode {
  id: string;
  label: string;
  resourceLink: string;
  children: FormNode[];
}

export default function AdminRoadmapForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes] = useState<FormNode[]>([
    { id: crypto.randomUUID(), label: '', resourceLink: '', children: [] }
  ]);

  const handleNodeChange = (path: number[], field: 'label' | 'resourceLink', value: string) => {
    setNodes(currentNodes => {
      const newNodes = JSON.parse(JSON.stringify(currentNodes));
      let target = newNodes;
      path.slice(0, -1).forEach(index => {
        target = target[index].children;
      });
      target[path[path.length - 1]][field] = value;
      return newNodes;
    });
  };

  const addChildNode = (path: number[]) => {
    setNodes(currentNodes => {
        const newNodes = JSON.parse(JSON.stringify(currentNodes));
        let target = newNodes;
        path.forEach(index => {
            target = target[index].children;
        });
        target.push({ id: crypto.randomUUID(), label: '', resourceLink: '', children: [] });
        return newNodes;
    });
  };

  const addTopLevelNode = () => {
    setNodes(currentNodes => [
        ...currentNodes,
        { id: crypto.randomUUID(), label: '', resourceLink: '', children: [] }
    ]);
  };
  
  const renderNodes = (nodes: FormNode[], path: number[] = []) => {
    return (
      <div className="ml-6 space-y-2 border-l-2 border-gray-700 pl-4">
        {nodes.map((node, index) => {
          const currentPath = [...path, index];
          return (
            <div key={node.id} className="p-2 bg-gray-800 rounded-md">
              <input 
                type="text"
                placeholder="Topic Label"
                value={node.label}
                onChange={(e) => handleNodeChange(currentPath, 'label', e.target.value)}
                className="w-full p-2 mb-1 bg-gray-700 rounded"
              />
              <input 
                type="text"
                placeholder="Resource Link (optional)"
                value={node.resourceLink}
                onChange={(e) => handleNodeChange(currentPath, 'resourceLink', e.target.value)}
                className="w-full p-2 mb-2 bg-gray-700 rounded"
              />
              <button type="button" onClick={() => addChildNode(currentPath)} className="text-xs text-blue-400 hover:text-blue-300">
                + Add Sub-topic
              </button>
              {node.children.length > 0 && renderNodes(node.children, currentPath)}
            </div>
          );
        })}
      </div>
    );
  };

  // --- THIS IS THE UPDATE ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToast = toast.loading('Generating and saving roadmap...');

    try {
      const res = await fetch('/api/roadmaps/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          structure: nodes, // Send the nested node structure to the seeding API
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create roadmap');
      }

      toast.success('Roadmap created successfully!', { id: loadingToast });
      // Clear the form on success
      setTitle('');
      setDescription('');
      setNodes([{ id: crypto.randomUUID(), label: '', resourceLink: '', children: [] }]);

    } catch (error) {
      toast.error('Something went wrong. Make sure you are an admin.', { id: loadingToast });
      console.error(error);
    }
  };
  // --- END OF UPDATE ---

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <Toaster position="top-center" />
      <div>
        <label>Roadmap Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full p-2 bg-gray-800 rounded-md" />
      </div>
      <div>
        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} className="w-full p-2 bg-gray-800 rounded-md" />
      </div>
      <div>
        <label>Topics</label>
        {renderNodes(nodes)}
        <button type="button" onClick={addTopLevelNode} className="mt-2 text-sm text-green-400 hover:text-green-300">
          + Add Top-Level Topic
        </button>
      </div>
      <button type="submit" className="px-6 py-2 bg-primary rounded-md">Create Roadmap</button>
    </form>
  );
}