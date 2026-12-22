export type AnimationStep = {
  array: number[];
  currentIndex: number; // The outer loop index
  comparing: number;    // The inner loop index being checked
  minimum: number;      // The index of the current minimum value found
  swapped: boolean;
  sorted: number[];
  pseudoCodeLine: number;
};

export function getSelectionSortAnimations(array: number[]): AnimationStep[] {
  const animations: AnimationStep[] = [];
  const n = array.length;
  const sortedIndices: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    animations.push({ array: [...array], currentIndex: i, comparing: -1, minimum: minIndex, swapped: false, sorted: [...sortedIndices], pseudoCodeLine: 1 });
    
    for (let j = i + 1; j < n; j++) {
      animations.push({ array: [...array], currentIndex: i, comparing: j, minimum: minIndex, swapped: false, sorted: [...sortedIndices], pseudoCodeLine: 2 });
      if (array[j] < array[minIndex]) {
        minIndex = j;
        animations.push({ array: [...array], currentIndex: i, comparing: j, minimum: minIndex, swapped: false, sorted: [...sortedIndices], pseudoCodeLine: 3 });
      }
    }
    
    animations.push({ array: [...array], currentIndex: i, comparing: -1, minimum: minIndex, swapped: false, sorted: [...sortedIndices], pseudoCodeLine: 4 });
    [array[i], array[minIndex]] = [array[minIndex], array[i]];
    animations.push({ array: [...array], currentIndex: i, comparing: -1, minimum: i, swapped: true, sorted: [...sortedIndices], pseudoCodeLine: 4 });
    
    sortedIndices.push(i);
  }

  const finalSorted = Array.from(Array(n).keys());
  animations.push({ array: [...array], currentIndex: -1, comparing: -1, minimum: -1, swapped: false, sorted: finalSorted, pseudoCodeLine: 5 });
  return animations;
}