// src/lib/algorithms/trees/avl.ts
import { Node, Edge } from "reactflow";
import dagre from "dagre";

class AVLNode {
  key: number;
  height: number;
  left: AVLNode | null;
  right: AVLNode | null;

  constructor(key: number) {
    this.key = key;
    this.height = 1;
    this.left = null;
    this.right = null;
  }
}

export type AnimationStep = {
  nodes: Node[];
  edges: Edge[];
  highlightedNode?: string;
  traversalPath?: string[];
  message?: string;
};

export class AVLTree {
  root: AVLNode | null = null;

  private getHeight = (node: AVLNode | null): number => (node ? node.height : 0);
  private updateHeight = (node: AVLNode) =>
    1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
  private getBalance = (node: AVLNode | null): number =>
    node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;

  private rightRotate(y: AVLNode): AVLNode {
    const x = y.left!;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    y.height = this.updateHeight(y);
    x.height = this.updateHeight(x);

    return x;
  }

  private leftRotate(x: AVLNode): AVLNode {
    const y = x.right!;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    x.height = this.updateHeight(x);
    y.height = this.updateHeight(y);

    return y;
  }

  insertFromArray(keys: number[]): AnimationStep[] {
    this.root = null;
    const allAnimations: AnimationStep[] = [];
    keys.forEach((key) => {
      allAnimations.push(...this.insert(key));
    });
    return allAnimations;
  }

  insert(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    const insertNode = (node: AVLNode | null, key: number): AVLNode => {
      if (node) {
        path.push(node.key.toString());
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            traversalPath: [...path],
            message: `Visiting node ${node.key}`,
          })
        );
      } else {
        animations.push(
          this.createAnimationStep({
            traversalPath: [...path],
            message: `Found empty position - inserting ${key}`,
          })
        );
      }

      if (!node) {
        animations.push(this.createAnimationStep({ message: `Successfully inserted ${key}` }));
        return new AVLNode(key);
      }

      animations.push(
        this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `Comparing ${key} with ${node.key}`,
        })
      );

      if (key < node.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `${key} < ${node.key}, going left`,
          })
        );
        node.left = insertNode(node.left, key);
      } else if (key > node.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `${key} > ${node.key}, going right`,
          })
        );
        node.right = insertNode(node.right, key);
      } else {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `${key} already exists, skipping`,
          })
        );
        return node;
      }

      // Update height and check balance
      node.height = this.updateHeight(node);
      const balance = this.getBalance(node);

      // Check for imbalance
      if (Math.abs(balance) > 1) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Imbalance detected at node ${node.key} (balance: ${balance})`,
          })
        );
      }

      // Left Left Case
      if (balance > 1 && node.left && key < node.left.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Left-Left imbalance → Performing right rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.rightRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Right rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Right Right Case
      if (balance < -1 && node.right && key > node.right.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Right-Right imbalance → Performing left rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.leftRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Left rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Left Right Case
      if (balance > 1 && node.left && key > node.left.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Left-Right imbalance → First left rotation at ${node.left.key}`,
          })
        );
        node.left = this.leftRotate(node.left);
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Now right rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.rightRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Left-Right rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Right Left Case
      if (balance < -1 && node.right && key < node.right.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Right-Left imbalance → First right rotation at ${node.right.key}`,
          })
        );
        node.right = this.rightRotate(node.right);
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Now left rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.leftRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Right-Left rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      return node;
    };

    this.root = insertNode(this.root, key);
    animations.push(this.createAnimationStep({ message: "Insertion complete - tree remains balanced" }));
    return animations;
  }

  delete(key: number): AnimationStep[] {
    const animations: AnimationStep[] = [];
    const path: string[] = [];

    // Don't check existence first - let the deletion process show the search

    const findMinValue = (node: AVLNode): AVLNode => {
      while (node.left) node = node.left;
      return node;
    };

    const deleteNode = (node: AVLNode | null, key: number): AVLNode | null => {
      if (!node) return null;
      
      path.push(node.key.toString());
      animations.push(
        this.createAnimationStep({
          highlightedNode: node.key.toString(),
          traversalPath: [...path],
          message: `Visiting node ${node.key}`,
        })
      );

      if (key < node.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `${key} < ${node.key}, searching left subtree`,
          })
        );
        node.left = deleteNode(node.left, key);
      } else if (key > node.key) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `${key} > ${node.key}, searching right subtree`,
          })
        );
        node.right = deleteNode(node.right, key);
      } else {
        // Node to be deleted found
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            traversalPath: [...path],
            message: `Found node ${node.key} - preparing to delete`,
          })
        );
        
        if (!node.left || !node.right) {
          // Node with only one child or no child
          const temp = node.left ? node.left : node.right;
          if (!temp) {
            // No child case
            animations.push(
              this.createAnimationStep({
                message: `Node ${key} has no children - removing leaf node`,
              })
            );
            return null;
          } else {
            // One child case
            animations.push(
              this.createAnimationStep({
                message: `Node ${key} has one child - replacing with child node ${temp.key}`,
              })
            );
            return temp;
          }
        } else {
          // Node with two children: Get the inorder successor
          const successor = findMinValue(node.right);
          animations.push(
            this.createAnimationStep({
              highlightedNode: successor.key.toString(),
              message: `Node ${key} has two children - replacing with successor ${successor.key}`,
            })
          );
          node.key = successor.key;
          animations.push(
            this.createAnimationStep({
              highlightedNode: node.key.toString(),
              message: `Replaced ${key} with ${successor.key}, now deleting original ${successor.key}`,
            })
          );
          node.right = deleteNode(node.right, successor.key);
        }
      }

      // If the tree had only one node then return
      if (!node) return node;

      // Update height and check balance after recursive calls
      node.height = this.updateHeight(node);
      const balance = this.getBalance(node);

      // Add animation step to show current balance after deletion
      animations.push(
        this.createAnimationStep({
          highlightedNode: node.key.toString(),
          message: `Updated node ${node.key}, balance factor: ${balance}`,
        })
      );

      // Check for imbalance after deletion
      if (Math.abs(balance) > 1) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Imbalance detected at node ${node.key} after deletion (balance: ${balance})`,
          })
        );
      }

      // Left Left Case
      if (balance > 1 && node.left && this.getBalance(node.left) >= 0) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Left-Left imbalance → Performing right rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.rightRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Right rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Left Right Case
      if (balance > 1 && node.left && this.getBalance(node.left) < 0) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Left-Right imbalance → First left rotation at ${node.left.key}`,
          })
        );
        node.left = this.leftRotate(node.left);
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Now right rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.rightRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Left-Right rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Right Right Case
      if (balance < -1 && node.right && this.getBalance(node.right) <= 0) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Right-Right imbalance → Performing left rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.leftRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Left rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      // Right Left Case
      if (balance < -1 && node.right && this.getBalance(node.right) > 0) {
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Right-Left imbalance → First right rotation at ${node.right.key}`,
          })
        );
        node.right = this.rightRotate(node.right);
        animations.push(
          this.createAnimationStep({
            highlightedNode: node.key.toString(),
            message: `Now left rotation at ${node.key}`,
          })
        );
        const rotatedNode = this.leftRotate(node);
        animations.push(
          this.createAnimationStep({
            highlightedNode: rotatedNode.key.toString(),
            message: `Right-Left rotation complete - new root: ${rotatedNode.key}`,
          })
        );
        return rotatedNode;
      }

      return node;
    };

    this.root = deleteNode(this.root, key);
    animations.push(this.createAnimationStep({ message: "Deletion complete - tree remains balanced" }));
    return animations;
  }

  // Helper method to check if a node exists
  private findNode(node: AVLNode | null, key: number): boolean {
    if (!node) return false;
    if (key === node.key) return true;
    if (key < node.key) return this.findNode(node.left, key);
    return this.findNode(node.right, key);
  }

  createAnimationStep(options: {
    highlightedNode?: string;
    traversalPath?: string[];
    message?: string;
  }): AnimationStep {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: "TB", nodesep: 50, ranksep: 80 });

    const localNodes: Node[] = [];
    const localEdges: Edge[] = [];
    const phantomNodes: Set<string> = new Set();

    const buildGraph = (node: AVLNode | null) => {
      if (!node) return;
      
      const id = node.key.toString();
      dagreGraph.setNode(id, { width: 50, height: 50 });
      
      // Handle single child placement with phantom nodes for proper positioning
      const hasLeft = node.left !== null;
      const hasRight = node.right !== null;
      
      if (hasLeft && !hasRight) {
        // Only left child exists, add phantom right node for proper spacing
        const phantomId = `phantom-${id}-right`;
        phantomNodes.add(phantomId);
        dagreGraph.setNode(phantomId, { width: 50, height: 50 });
        dagreGraph.setEdge(id, node.left!.key.toString());
        dagreGraph.setEdge(id, phantomId);
        buildGraph(node.left);
      } else if (!hasLeft && hasRight) {
        // Only right child exists, add phantom left node for proper spacing
        const phantomId = `phantom-${id}-left`;
        phantomNodes.add(phantomId);
        dagreGraph.setNode(phantomId, { width: 50, height: 50 });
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
        position: { x: node.x - 25, y: node.y - 25 },
        data: { label: nodeId },
        style: {
          background:
            options.highlightedNode === nodeId
              ? "#ef4444"
              : options.traversalPath?.includes(nodeId)
              ? "#10b981"
              : "#3b82f6",
          color: "#ffffff",
          border: "2px solid #1f2937",
          borderRadius: "50%",
          width: 50,
          height: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          fontWeight: "bold",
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
        type: "straight",
        style: { strokeWidth: 3, stroke: "#374151" },
        animated: true,
      });
    });

    return {
      nodes: localNodes,
      edges: localEdges,
      highlightedNode: options.highlightedNode,
      traversalPath: options.traversalPath,
      message: options.message,
    };
  }
}