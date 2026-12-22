// src/lib/algorithms/sorting/bubbleSort.ts
export type AnimationStep = {
  array: number[];
  comparing: number[];
  swapped: boolean;
  sorted: number[];
  pseudoCodeLine: number;
};

export function getBubbleSortAnimations(array: number[]): AnimationStep[] {
  const animations: AnimationStep[] = [];
  const n = array.length;
  const sortedIndices: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    animations.push({
      array: [...array],
      comparing: [],
      swapped: false,
      sorted: [...sortedIndices],
      pseudoCodeLine: 1,
    });
    let didSwap = false;
    for (let j = 0; j < n - i - 1; j++) {
      animations.push({
        array: [...array],
        comparing: [j, j + 1],
        swapped: false,
        sorted: [...sortedIndices],
        pseudoCodeLine: 2,
      });
      if (array[j] > array[j + 1]) {
        animations.push({
          array: [...array],
          comparing: [j, j + 1],
          swapped: false,
          sorted: [...sortedIndices],
          pseudoCodeLine: 3,
        });
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        didSwap = true;
        animations.push({
          array: [...array],
          comparing: [j, j + 1],
          swapped: true,
          sorted: [...sortedIndices],
          pseudoCodeLine: 4,
        });
      }
    }
    sortedIndices.push(n - 1 - i);
    if (!didSwap) {
      animations.push({
        array: [...array],
        comparing: [],
        swapped: false,
        sorted: [...sortedIndices],
        pseudoCodeLine: 5,
      });
      break;
    }
  }

  const finalSorted = Array.from(Array(n).keys());
  animations.push({
    array: [...array],
    comparing: [],
    swapped: false,
    sorted: finalSorted,
    pseudoCodeLine: 6,
  });
  return animations;
}