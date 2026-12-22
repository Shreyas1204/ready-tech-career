import { Node, Edge } from 'reactflow';
import dagre from 'dagre';

class BSTNode {
  key: number;
  left: BSTNode | null;
  right: BSTNode | null;
  constructor(key: number) { this.key = key; this.left = null; this.right = null; }
}

export type AnimationStep = {
  nodes: Node[];
  edges: Edge[];
  highlightedNode?: string;
  traversalPath?: string[];
  message?: string;
};

export class BinarySearchTree {
  root: BSTNode | null = null;

  insertFromArray(keys: number[]): AnimationStep[] {
    this.root = null;
    let allAnimations: AnimationStep[] = [];
    keys.forEach(key => {
      const animationsForKey = this.insert(key);
      allAnimations = [...allAnimations, ...animationsForKey];
    });
    return allAnimations;
  }

  insert(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const insertNode = (node: BSTNode | null, key: number): BSTNode => {
      if (node) {
        path.push(node.key.toString());
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          traversalPath: [...path],
          message: `Visiting node ${node.key}`
        }));
      } else {
        animations.push(this.createAnimationStep({
          traversalPath: [...path],
          message: `Found empty position - inserting ${key}`
        }));
      }

      if (!node) {
        animations.push(this.createAnimationStep({ 
          highlightedNode: key.toString(),
          message: `Successfully inserted ${key}`
        }));
        return new BSTNode(key);
      }

      animations.push(this.createAnimationStep({
        highlightedNode: node.key.toString(),
        message: `Comparing ${key} with ${node.key}`
      }));

      if (key < node.key) {
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `${key} < ${node.key}, going left`
        }));
        node.left = insertNode(node.left, key);
      } else if (key > node.key) {
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `${key} > ${node.key}, going right`
        }));
        node.right = insertNode(node.right, key);
      } else {
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `${key} already exists, skipping insertion`
        }));
      }
      
      return node;
    };

    this.root = insertNode(this.root, key);
    animations.push(this.createAnimationStep({ 
      message: "Insertion complete"
    }));
    return animations;
  }

  delete(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const findMinValue = (node: BSTNode): BSTNode => {
      while (node.left) node = node.left;
      return node;
    };

    const deleteNode = (node: BSTNode | null, key: number): BSTNode | null => {
      if (!node) {
        animations.push(this.createAnimationStep({
          message: `Node ${key} not found in tree`
        }));
        return null;
      }

      path.push(node.key.toString());
      animations.push(this.createAnimationStep({
        highlightedNode: node.key.toString(),
        traversalPath: [...path],
        message: `Visiting node ${node.key}`
      }));

      if (key < node.key) {
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `${key} < ${node.key}, searching left subtree`
        }));
        node.left = deleteNode(node.left, key);
      } else if (key > node.key) {
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `${key} > ${node.key}, searching right subtree`
        }));
        node.right = deleteNode(node.right, key);
      } else {
        // Node to be deleted found
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `Found node ${key} - preparing to delete`
        }));

        if (!node.left) {
          animations.push(this.createAnimationStep({
            message: `Node ${key} has no left child - replacing with right child`
          }));
          return node.right;
        }
        if (!node.right) {
          animations.push(this.createAnimationStep({
            message: `Node ${key} has no right child - replacing with left child`
          }));
          return node.left;
        }

        // Node with two children: Get the inorder successor
        const successor = findMinValue(node.right);
        animations.push(this.createAnimationStep({
          highlightedNode: successor.key.toString(),
          message: `Node ${key} has two children - replacing with successor ${successor.key}`
        }));
        
        node.key = successor.key;
        node.right = deleteNode(node.right, successor.key);
      }
      return node;
    };

    this.root = deleteNode(this.root, key);
    animations.push(this.createAnimationStep({
      message: "Deletion complete"
    }));
    return animations;
  }

  inOrderTraversal(): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const traverse = (node: BSTNode | null) => {
      if (node) {
        traverse(node.left);
        path.push(node.key.toString());
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          traversalPath: [...path],
          message: `Visiting ${node.key} (In-order)`
        }));
        traverse(node.right);
      }
    };

    animations.push(this.createAnimationStep({
      message: "Starting In-order traversal (Left → Root → Right)"
    }));
    traverse(this.root);
    animations.push(this.createAnimationStep({
      traversalPath: [...path],
      message: "In-order traversal complete"
    }));
    return animations;
  }

  preOrderTraversal(): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const traverse = (node: BSTNode | null) => {
      if (node) {
        path.push(node.key.toString());
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          traversalPath: [...path],
          message: `Visiting ${node.key} (Pre-order)`
        }));
        traverse(node.left);
        traverse(node.right);
      }
    };

    animations.push(this.createAnimationStep({
      message: "Starting Pre-order traversal (Root → Left → Right)"
    }));
    traverse(this.root);
    animations.push(this.createAnimationStep({
      traversalPath: [...path],
      message: "Pre-order traversal complete"
    }));
    return animations;
  }

  postOrderTraversal(): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const traverse = (node: BSTNode | null) => {
      if (node) {
        traverse(node.left);
        traverse(node.right);
        path.push(node.key.toString());
        animations.push(this.createAnimationStep({
          highlightedNode: node.key.toString(),
          traversalPath: [...path],
          message: `Visiting ${node.key} (Post-order)`
        }));
      }
    };

    animations.push(this.createAnimationStep({
      message: "Starting Post-order traversal (Left → Right → Root)"
    }));
    traverse(this.root);
    animations.push(this.createAnimationStep({
      traversalPath: [...path],
      message: "Post-order traversal complete"
    }));
    return animations;
  }
  
  getInOrder(): number[] {
    const result: number[] = [];
    const traverse = (node: BSTNode | null) => {
      if (node) { traverse(node.left); result.push(node.key); traverse(node.right); }
    };
    traverse(this.root);
    return result;
  }
  
  getPreOrder(): number[] {
    const result: number[] = [];
    const traverse = (node: BSTNode | null) => {
      if (node) { result.push(node.key); traverse(node.left); traverse(node.right); }
    };
    traverse(this.root);
    return result;
  }

  getPostOrder(): number[] {
    const result: number[] = [];
    const traverse = (node: BSTNode | null) => {
      if (node) { traverse(node.left); traverse(node.right); result.push(node.key); }
    };
    traverse(this.root);
    return result;
  }

  createAnimationStep(options: { 
    highlightedNode?: string, 
    traversalPath?: string[],
    message?: string 
  }): AnimationStep {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'TB', nodesep: 40, ranksep: 70 });

    const localNodes: Node[] = [];
    const localEdges: Edge[] = [];
    const phantomNodes: Set<string> = new Set();
    
    const buildGraph = (node: BSTNode | null) => {
      if (!node) return;
      
      const id = node.key.toString();
      dagreGraph.setNode(id, { width: 40, height: 40 });
      
      // Handle single child placement with phantom nodes for proper positioning
      const hasLeft = node.left !== null;
      const hasRight = node.right !== null;
      
      if (hasLeft && !hasRight) {
        // Only left child exists, add phantom right node for proper spacing
        const phantomId = `phantom-${id}-right`;
        phantomNodes.add(phantomId);
        dagreGraph.setNode(phantomId, { width: 40, height: 40 });
        dagreGraph.setEdge(id, node.left!.key.toString());
        dagreGraph.setEdge(id, phantomId);
        buildGraph(node.left);
      } else if (!hasLeft && hasRight) {
        // Only right child exists, add phantom left node for proper spacing
        const phantomId = `phantom-${id}-left`;
        phantomNodes.add(phantomId);
        dagreGraph.setNode(phantomId, { width: 40, height: 40 });
        dagreGraph.setEdge(id, phantomId);
        dagreGraph.setEdge(id, node.right!.key.toString());
        buildGraph(node.right);
      } else {
        // Both children exist or no children - normal case
        if (node.left) {
          dagreGraph.setEdge(id, node.left.key.toString());
          buildGraph(node.left);
        }
        if (node.right) {
          dagreGraph.setEdge(id, node.right.key.toString());
          buildGraph(node.right);
        }
      }
    };

    buildGraph(this.root);
    dagre.layout(dagreGraph);

    dagreGraph.nodes().forEach((nodeId) => {
      // Skip phantom nodes when creating actual visible nodes
      if (phantomNodes.has(nodeId)) return;
      
      const node = dagreGraph.node(nodeId);
      localNodes.push({
        id: nodeId,
        position: { x: node.x - 20, y: node.y - 20 },
        data: { label: nodeId },
        style: {
          background: options.highlightedNode === nodeId 
            ? '#4f46e5' 
            : (options.traversalPath?.includes(nodeId) ? '#10b981' : '#f0f0f0'),
          color: options.highlightedNode === nodeId ? '#ffffff' : '#333333',
          border: '2px solid #333333',
          borderRadius: '50%',
          width: 40,
          height: 40,
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 'bold',
        },
      });
    });

    dagreGraph.edges().forEach((edge) => {
      // Skip edges to phantom nodes
      if (phantomNodes.has(edge.w)) return;
      
      localEdges.push({ 
        id: `e-${edge.v}-${edge.w}`, 
        source: edge.v, 
        target: edge.w, 
        type: 'straight',
        style: { strokeWidth: 2, stroke: '#333333' },
        animated: true,
      });
    });
    
    return { 
      nodes: localNodes, 
      edges: localEdges, 
      highlightedNode: options.highlightedNode, 
      traversalPath: options.traversalPath,
      message: options.message
    };
  }
}