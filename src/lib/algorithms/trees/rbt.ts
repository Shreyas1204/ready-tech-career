import { Node, Edge } from 'reactflow';
import dagre from 'dagre';

type NodeColor = 'RED' | 'BLACK';

class RBTNode {
  key: number;
  color: NodeColor;
  parent: RBTNode;
  left: RBTNode;
  right: RBTNode;
  
  constructor(key: number, nil: RBTNode) {
    this.key = key;
    this.parent = nil;
    this.left = nil;
    this.right = nil;
    this.color = 'RED';
  }
}

export type AnimationStep = {
  nodes: Node[];
  edges: Edge[];
  message: string;
  highlightedNode?: string;
  doubleBlackNodeId?: string;
};

export class RedBlackTree {
  NIL: RBTNode;
  root: RBTNode;

  constructor() {
    this.NIL = new RBTNode(0, null!);
    this.NIL.color = 'BLACK';
    this.NIL.parent = this.NIL;
    this.root = this.NIL;
  }

  private leftRotate(x: RBTNode) {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.NIL) y.left.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  }

  private rightRotate(x: RBTNode) {
    const y = x.left;
    x.left = y.right;
    if (y.right !== this.NIL) y.right.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
  }
  
  insertFromArray(keys: number[]): AnimationStep[] {
    this.root = this.NIL;
    const allAnimations: AnimationStep[] = [];
    keys.forEach(key => {
      allAnimations.push(...this.insert(key));
    });
    return allAnimations;
  }

  insert(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const node = new RBTNode(key, this.NIL);
    let y = this.NIL;
    let x = this.root;

    // Search for insertion position
    while (x !== this.NIL) {
      y = x;
      animations.push(this.createAnimationStep({ 
        message: `Visiting node ${x.key}, comparing with ${key}`,
        highlightedNode: x.key.toString()
      }));
      
      if (node.key < x.key) {
        animations.push(this.createAnimationStep({ 
          message: `${key} < ${x.key}, going left`,
          highlightedNode: x.key.toString()
        }));
        x = x.left;
      } else if (node.key > x.key) {
        animations.push(this.createAnimationStep({ 
          message: `${key} > ${x.key}, going right`,
          highlightedNode: x.key.toString()
        }));
        x = x.right;
      } else {
        animations.push(this.createAnimationStep({ 
          message: `${key} already exists, skipping insertion`,
          highlightedNode: x.key.toString()
        }));
        return animations;
      }
    }

    // Insert the new node
    node.parent = y;
    if (y === this.NIL) {
      this.root = node;
      animations.push(this.createAnimationStep({ 
        message: `Found empty tree - inserting ${key} as root`,
        highlightedNode: key.toString()
      }));
    } else if (node.key < y.key) {
      y.left = node;
      animations.push(this.createAnimationStep({ 
        message: `Inserting ${key} as left child of ${y.key}`,
        highlightedNode: key.toString()
      }));
    } else {
      y.right = node;
      animations.push(this.createAnimationStep({ 
        message: `Inserting ${key} as right child of ${y.key}`,
        highlightedNode: key.toString()
      }));
    }
    
    animations.push(this.createAnimationStep({ 
      message: `Node ${key} inserted as RED - checking for violations`,
      highlightedNode: key.toString()
    }));
    
    // Handle root case
    if (node.parent === this.NIL) {
      node.color = 'BLACK';
      animations.push(this.createAnimationStep({ 
        message: `Root node ${key} recolored to BLACK`,
        highlightedNode: key.toString()
      }));
      return animations;
    }

    // If parent is black, no violation
    if (node.parent.parent === this.NIL) {
      animations.push(this.createAnimationStep({ 
        message: `Parent is BLACK - no violation, insertion complete`
      }));
      return animations;
    }

    // Fix violations
    this.insertFixup(node, animations);
    return animations;
  }

  private insertFixup(k: RBTNode, animations: AnimationStep[]) {
    while (k !== this.root && k.parent.color === 'RED') {
      animations.push(this.createAnimationStep({ 
        message: `Red-Red violation at node ${k.key} - fixing...`,
        highlightedNode: k.key.toString()
      }));

      if (k.parent === k.parent.parent.left) {
        const u = k.parent.parent.right; // Uncle
        if (u.color === 'RED') {
          animations.push(this.createAnimationStep({ 
            message: `Case 1: Uncle ${u === this.NIL ? 'NIL' : u.key} is RED - recoloring`
          }));
          k.parent.color = 'BLACK';
          u.color = 'BLACK';
          k.parent.parent.color = 'RED';
          k = k.parent.parent;
          animations.push(this.createAnimationStep({ 
            message: `Recolored parent, uncle to BLACK and grandparent to RED`
          }));
        } else {
          if (k === k.parent.right) {
            animations.push(this.createAnimationStep({ 
              message: `Case 2: Left-Right case - left rotating at parent ${k.parent.key}`
            }));
            k = k.parent;
            this.leftRotate(k);
          }
          animations.push(this.createAnimationStep({ 
            message: `Case 3: Left-Left case - recoloring and right rotating at grandparent ${k.parent.parent.key}`
          }));
          k.parent.color = 'BLACK';
          k.parent.parent.color = 'RED';
          this.rightRotate(k.parent.parent);
        }
      } else {
        const u = k.parent.parent.left; // Uncle
        if (u.color === 'RED') {
          animations.push(this.createAnimationStep({ 
            message: `Case 1: Uncle ${u === this.NIL ? 'NIL' : u.key} is RED - recoloring`
          }));
          k.parent.color = 'BLACK';
          u.color = 'BLACK';
          k.parent.parent.color = 'RED';
          k = k.parent.parent;
          animations.push(this.createAnimationStep({ 
            message: `Recolored parent, uncle to BLACK and grandparent to RED`
          }));
        } else {
          if (k === k.parent.left) {
            animations.push(this.createAnimationStep({ 
              message: `Case 2: Right-Left case - right rotating at parent ${k.parent.key}`
            }));
            k = k.parent;
            this.rightRotate(k);
          }
          animations.push(this.createAnimationStep({ 
            message: `Case 3: Right-Right case - recoloring and left rotating at grandparent ${k.parent.parent.key}`
          }));
          k.parent.color = 'BLACK';
          k.parent.parent.color = 'RED';
          this.leftRotate(k.parent.parent);
        }
      }
    }
    this.root.color = 'BLACK';
    animations.push(this.createAnimationStep({ 
      message: `Ensured root is BLACK - Red-Black properties restored`
    }));
  }

  private rbTransplant(u: RBTNode, v: RBTNode) {
    if (u.parent === this.NIL) this.root = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    v.parent = u.parent;
  }

  private minimum(node: RBTNode): RBTNode {
    while (node.left !== this.NIL) node = node.left;
    return node;
  }

  private deleteFixup(x: RBTNode, animations: AnimationStep[]) {
    while (x !== this.root && x.color === 'BLACK') {
      animations.push(this.createAnimationStep({
        message: `Double-black violation at ${x === this.NIL ? 'NIL' : x.key} - fixing...`,
        doubleBlackNodeId: x === this.NIL ? 'NIL' : x.key.toString()
      }));

      if (x === x.parent.left) {
        let s = x.parent.right; // Sibling
        
        // Case 1: Sibling is RED
        if (s.color === 'RED') {
          animations.push(this.createAnimationStep({
            message: `Case 1: Sibling ${s.key} is RED - recoloring and rotating`
          }));
          s.color = 'BLACK';
          x.parent.color = 'RED';
          this.leftRotate(x.parent);
          s = x.parent.right;
        }
        
        // Case 2: Sibling and its children are BLACK
        if (s.left.color === 'BLACK' && s.right.color === 'BLACK') {
          animations.push(this.createAnimationStep({
            message: `Case 2: Sibling and its children are BLACK - recoloring sibling to RED`
          }));
          s.color = 'RED';
          x = x.parent;
        } else {
          // Case 3: Sibling's right child is BLACK
          if (s.right.color === 'BLACK') {
            animations.push(this.createAnimationStep({
              message: `Case 3: Sibling's right child is BLACK - preparing for Case 4`
            }));
            s.left.color = 'BLACK';
            s.color = 'RED';
            this.rightRotate(s);
            s = x.parent.right;
          }
          
          // Case 4: Sibling's right child is RED
          animations.push(this.createAnimationStep({
            message: `Case 4: Sibling's right child is RED - final recoloring and rotation`
          }));
          s.color = x.parent.color;
          x.parent.color = 'BLACK';
          s.right.color = 'BLACK';
          this.leftRotate(x.parent);
          x = this.root;
        }
      } else {
        let s = x.parent.left; // Sibling
        
        // Case 1: Sibling is RED
        if (s.color === 'RED') {
          animations.push(this.createAnimationStep({
            message: `Case 1: Sibling ${s.key} is RED - recoloring and rotating`
          }));
          s.color = 'BLACK';
          x.parent.color = 'RED';
          this.rightRotate(x.parent);
          s = x.parent.left;
        }
        
        // Case 2: Sibling and its children are BLACK
        if (s.right.color === 'BLACK' && s.left.color === 'BLACK') {
          animations.push(this.createAnimationStep({
            message: `Case 2: Sibling and its children are BLACK - recoloring sibling to RED`
          }));
          s.color = 'RED';
          x = x.parent;
        } else {
          // Case 3: Sibling's left child is BLACK
          if (s.left.color === 'BLACK') {
            animations.push(this.createAnimationStep({
              message: `Case 3: Sibling's left child is BLACK - preparing for Case 4`
            }));
            s.right.color = 'BLACK';
            s.color = 'RED';
            this.leftRotate(s);
            s = x.parent.left;
          }
          
          // Case 4: Sibling's left child is RED
          animations.push(this.createAnimationStep({
            message: `Case 4: Sibling's left child is RED - final recoloring and rotation`
          }));
          s.color = x.parent.color;
          x.parent.color = 'BLACK';
          s.left.color = 'BLACK';
          this.rightRotate(x.parent);
          x = this.root;
        }
      }
    }
    x.color = 'BLACK';
    animations.push(this.createAnimationStep({
      message: `Double-black violation fixed - Red-Black properties restored`
    }));
  }

  delete(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    let z = this.NIL;
    let node = this.root;
    
    // Search for the node to delete
    while (node !== this.NIL) {
      animations.push(this.createAnimationStep({
        message: `Searching for ${key}, visiting node ${node.key}`,
        highlightedNode: node.key.toString()
      }));
      
      if (node.key === key) {
        z = node;
        break;
      }
      
      if (key < node.key) {
        animations.push(this.createAnimationStep({
          message: `${key} < ${node.key}, going left`
        }));
        node = node.left;
      } else {
        animations.push(this.createAnimationStep({
          message: `${key} > ${node.key}, going right`
        }));
        node = node.right;
      }
    }

    if (z === this.NIL) {
      animations.push(this.createAnimationStep({
        message: `Node ${key} not found in tree`
      }));
      return animations;
    }
    
    animations.push(this.createAnimationStep({
      message: `Found node ${key} - preparing for deletion`,
      highlightedNode: key.toString()
    }));
    
    let y = z;
    let yOriginalColor = y.color;
    let x: RBTNode;

    if (z.left === this.NIL) {
      animations.push(this.createAnimationStep({
        message: `Node ${key} has no left child - replacing with right subtree`
      }));
      x = z.right;
      this.rbTransplant(z, z.right);
    } else if (z.right === this.NIL) {
      animations.push(this.createAnimationStep({
        message: `Node ${key} has no right child - replacing with left subtree`
      }));
      x = z.left;
      this.rbTransplant(z, z.left);
    } else {
      animations.push(this.createAnimationStep({
        message: `Node ${key} has two children - finding successor`
      }));
      y = this.minimum(z.right);
      yOriginalColor = y.color;
      x = y.right;
      
      animations.push(this.createAnimationStep({
        message: `Successor found: ${y.key} - replacing ${key} with ${y.key}`
      }));
      
      if (y.parent === z) {
        x.parent = y;
      } else {
        this.rbTransplant(y, y.right);
        y.right = z.right;
        y.right.parent = y;
      }
      this.rbTransplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      y.color = z.color;
    }
    
    animations.push(this.createAnimationStep({
      message: `Node ${key} deleted - checking for Red-Black violations`
    }));
    
    // Fix Red-Black violations if a black node was deleted
    if (yOriginalColor === 'BLACK') {
      animations.push(this.createAnimationStep({
        message: `Deleted node was BLACK - may need to fix double-black violations`
      }));
      this.deleteFixup(x, animations);
    }

    animations.push(this.createAnimationStep({
      message: `Deletion of ${key} complete - Red-Black properties maintained`
    }));
    return animations;
  }

  createAnimationStep(options: { 
    message: string, 
    highlightedNode?: string,
    doubleBlackNodeId?: string 
  }): AnimationStep {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 });
    
    const localNodes: Node[] = [];
    const localEdges: Edge[] = [];
    const phantomNodes: Set<string> = new Set();
    
    const buildGraph = (node: RBTNode) => {
      if (node === this.NIL) return;
      
      const id = node.key.toString();
      dagreGraph.setNode(id, { width: 60, height: 60 });
      
      // Always add NIL nodes for visualization
      const hasLeft = node.left !== this.NIL;
      const hasRight = node.right !== this.NIL;
      
      if (hasLeft) {
        dagreGraph.setEdge(id, node.left.key.toString());
        buildGraph(node.left);
      } else {
        // Add NIL node for left child
        const nilLeftId = `nil-${id}-left`;
        dagreGraph.setNode(nilLeftId, { width: 50, height: 30 });
        dagreGraph.setEdge(id, nilLeftId);
      }
      
      if (hasRight) {
        dagreGraph.setEdge(id, node.right.key.toString());
        buildGraph(node.right);
      } else {
        // Add NIL node for right child
        const nilRightId = `nil-${id}-right`;
        dagreGraph.setNode(nilRightId, { width: 50, height: 30 });
        dagreGraph.setEdge(id, nilRightId);
      }
    };

    if (this.root !== this.NIL) {
      buildGraph(this.root);
    }
    dagre.layout(dagreGraph);

    dagreGraph.nodes().forEach((nodeId) => {
      const nodeLayout = dagreGraph.node(nodeId);
      
      // Handle NIL nodes
      if (nodeId.startsWith('nil-')) {
        localNodes.push({
          id: nodeId,
          position: { x: nodeLayout.x - 25, y: nodeLayout.y - 15 },
          data: { label: 'NIL', isNIL: true },
          style: {
            background: '#000000',
            color: '#ffffff',
            border: '2px solid #1f2937',
            borderRadius: '4px', // Rectangle shape
            width: 50,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 'bold',
          },
        });
        return;
      }
      
      // Handle regular nodes
      const rbtNode = this.findNode(parseInt(nodeId));
      const isDoubleBlack = options.doubleBlackNodeId === nodeId;
      const isHighlighted = options.highlightedNode === nodeId;
      
      if (rbtNode) {
        localNodes.push({
          id: nodeId,
          position: { x: nodeLayout.x - 30, y: nodeLayout.y - 30 },
          data: { 
            label: nodeId, 
            color: rbtNode.color,
            isDoubleBlack,
            isHighlighted
          },
          style: {
            background: isHighlighted 
              ? '#fbbf24' 
              : rbtNode.color === 'RED' 
                ? '#ef4444' 
                : '#030303ff',
            color: '#ffffff',
            border: isDoubleBlack ? '4px solid #000000' : '2px solid #1f2937',
            borderRadius: isDoubleBlack ? '8px' : '50%',
            width: 60,
            height: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            fontWeight: 'bold',
            boxShadow: isHighlighted ? '0 0 20px #fbbf24' : '0 2px 8px rgba(0,0,0,0.3)',
          },
        });
      }
    });

    dagreGraph.edges().forEach((edge) => {
      // Skip edges to phantom nodes
      if (phantomNodes.has(edge.w)) return;
      
      localEdges.push({
        id: `e-${edge.v}-${edge.w}`,
        source: edge.v,
        target: edge.w,
        type: 'straight',
        style: { strokeWidth: 3, stroke: '#6b7280' },
        animated: true,
      });
    });
    
    return { 
      nodes: localNodes, 
      edges: localEdges, 
      message: options.message, 
      highlightedNode: options.highlightedNode,
      doubleBlackNodeId: options.doubleBlackNodeId 
    };
  }

  private findNode(key: number): RBTNode | null {
    let current = this.root;
    while (current !== this.NIL) {
      if (key === current.key) return current;
      if (key < current.key) current = current.left;
      else current = current.right;
    }
    return null;
  }
}