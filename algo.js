// Insertion sort: the first i items are sorted before each pass.
function insertionSort(arr) {
    // start from second element since first one is sorted
    for (let i = 1; i < arr.length; i++) {
        let currentElement = arr[i];
        let j = i - 1;

        // shift elements right until we find the correct
        while (j >= 0 && arr[j] > currentElement) {
            arr[j + 1] = arr[j];
            j--;
        }

        arr[j + 1] = currentElement;
    }

    return arr;
}

// Run with node algo.js. Each case must match exactly.
const assert = require("node:assert/strict");
for (const [input, expected] of [
    [[64, 34, 25, 12, 22, 11, 90], [11, 12, 22, 25, 34, 64, 90]],
    [[], []], [[7], [7]], [[1, 2, 3], [1, 2, 3]],
    [[3, 2, 1], [1, 2, 3]], [[4, -2, 4, 0], [-2, 0, 4, 4]]
]) {
    assert.deepEqual(insertionSort(input), expected);
    console.log("OK", input);
}
