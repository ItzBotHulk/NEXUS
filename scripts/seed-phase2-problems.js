const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const problemsData = [
  // 1. Two Sum Lookup Invariant (Easy)
  {
    slug: 'two-sum',
    title: 'Two Sum Lookup Invariant',
    difficulty: 'EASY',
    category: 'Arrays & Hash Table',
    acceptanceRate: 52.4,
    description: `Given an array of integers \`nums\` and an integer \`target\`, find two distinct indices \`i\` and \`j\` such that \`nums[i] + nums[j] == target\`.

You may assume that each input has exactly one valid solution, and you may not use the same element twice. You can return the indices in any order.

### Example 1:
\`\`\`
Input: nums = [2, 7, 11, 15], target = 9
Output: [0, 1]
Explanation: Because nums[0] + nums[1] == 2 + 7 == 9, we return [0, 1].
\`\`\`

### Example 2:
\`\`\`
Input: nums = [3, 2, 4], target = 6
Output: [1, 2]
Explanation: nums[1] + nums[2] == 2 + 4 == 6, we return [1, 2].
\`\`\`

### Example 3:
\`\`\`
Input: nums = [3, 3], target = 6
Output: [0, 1]
\`\`\`

### Constraints:
- \`2 <= nums.length <= 10^4\`
- \`-10^9 <= nums[i] <= 10^9\`
- \`-10^9 <= target <= 10^9\`
- Exactly one valid answer exists.`,
    hints: [
      'A brute force approach inspects all pairs in O(N^2) time. Can you do it in a single pass?',
      'As you iterate through the array, what information could you store in a hash map to immediately check if the complement (target - nums[i]) was seen previously?',
      'Map each number to its index: check if (target - num) exists in the map before inserting the current number.'
    ],
    solutionExplanation: `### Approach: One-Pass Hash Table Invariant

#### Intuition
Instead of scanning the remainder of the array for every element (\`O(N^2)\`), we can maintain a hash map of values seen so far along with their indices. For each element \`nums[i]\`, the required pair value is \`complement = target - nums[i]\`.

If \`complement\` is already present in our hash table, we have discovered our unique pair: \`[map[complement], i]\`. If not, we insert \`nums[i]\` into the hash table with value \`i\` and continue.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` where \`N\` is the number of elements in \`nums\`. Each lookup and insertion in the hash table takes \`O(1)\` average time.
- **Space Complexity**: \`O(N)\` to store up to \`N\` elements in the hash table.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}
\`\`\``,
    starterCode: {
      typescript: `function twoSum(nums: number[], target: number): number[] {\n    // Write your solution here\n    return [];\n}`,
      javascript: `function twoSum(nums, target) {\n    // Write your solution here\n    return [];\n}`,
      python: `class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution here\n        return []`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};`,
      go: `package main\n\nfunc twoSum(nums []int, target int) []int {\n    // Write your solution here\n    return []int{}\n}`,
      rust: `impl Solution {\n    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n        // Write your solution here\n        vec![]\n    }\n}`
    },
    testCases: [
      { input: '{"nums": [2, 7, 11, 15], "target": 9}', expectedOutput: '[0, 1]', isHidden: false, explanation: 'Sample 1' },
      { input: '{"nums": [3, 2, 4], "target": 6}', expectedOutput: '[1, 2]', isHidden: false, explanation: 'Sample 2' },
      { input: '{"nums": [3, 3], "target": 6}', expectedOutput: '[0, 1]', isHidden: false, explanation: 'Sample 3 duplicates' },
      { input: '{"nums": [-1, -2, -3, -4, -5], "target": -8}', expectedOutput: '[2, 4]', isHidden: true, explanation: 'Negative numbers' },
      { input: '{"nums": [0, 4, 3, 0], "target": 0}', expectedOutput: '[0, 3]', isHidden: true, explanation: 'Zeros' },
      { input: '{"nums": [-3, 4, 3, 90], "target": 0}', expectedOutput: '[0, 2]', isHidden: true, explanation: 'Zero target with opposites' },
      { input: '{"nums": [1000000000, 500000000, -500000000], "target": 0}', expectedOutput: '[1, 2]', isHidden: true, explanation: 'Large values' },
      { input: '{"nums": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "target": 19}', expectedOutput: '[8, 9]', isHidden: true, explanation: 'End of array' },
      { input: '{"nums": [5, 75, 25], "target": 100}', expectedOutput: '[1, 2]', isHidden: true, explanation: 'Multiples of 25' },
      { input: '{"nums": [11, 15, 2, 7], "target": 9}', expectedOutput: '[2, 3]', isHidden: true, explanation: 'Non-consecutive' }
    ]
  },

  // 2. Valid Anagram Signature (Easy)
  {
    slug: 'valid-anagram',
    title: 'Valid Anagram Signature',
    difficulty: 'EASY',
    category: 'Hash Table & Strings',
    acceptanceRate: 61.2,
    description: `Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

### Example 1:
\`\`\`
Input: s = "anagram", t = "nagaram"
Output: true
\`\`\`

### Example 2:
\`\`\`
Input: s = "rat", t = "car"
Output: false
\`\`\`

### Constraints:
- \`1 <= s.length, t.length <= 5 * 10^4\`
- \`s\` and \`t\` consist of lowercase English letters.`,
    hints: [
      'What happens if the lengths of the two strings differ?',
      'Can you count character frequencies with a fixed-size integer array of length 26?',
      'Increment counts for s, decrement for t. If every count returns to 0, they are anagrams.'
    ],
    solutionExplanation: `### Approach: Frequency Array Counting

#### Intuition
If two strings are anagrams, their lengths must be equal and the frequency count of each character must be identical. Since inputs consist of lowercase English letters, a 26-element array avoids hash map overhead.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` where \`N\` is string length.
- **Space Complexity**: \`O(1)\` auxiliary space (fixed 26-element integer table).

#### Reference Implementation (TypeScript)
\`\`\`typescript
function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const count = new Int32Array(26);
  for (let i = 0; i < s.length; i++) {
    count[s.charCodeAt(i) - 97]++;
    count[t.charCodeAt(i) - 97]--;
  }
  return count.every(c => c === 0);
}
\`\`\``,
    starterCode: {
      typescript: `function isAnagram(s: string, t: string): boolean {\n    // Write your solution here\n    return false;\n}`,
      javascript: `function isAnagram(s, t) {\n    // Write your solution here\n    return false;\n}`,
      python: `class Solution:\n    def isAnagram(self, s: str, t: str) -> bool:\n        # Write your solution here\n        return False`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        // Write your solution here\n        return false;\n    }\n}`,
      cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        // Write your solution here\n        return false;\n    }\n};`,
      go: `package main\n\nfunc isAnagram(s string, t string) bool {\n    // Write your solution here\n    return false\n}`,
      rust: `impl Solution {\n    pub fn is_anagram(s: String, t: String) -> bool {\n        // Write your solution here\n        false\n    }\n}`
    },
    testCases: [
      { input: '{"s": "anagram", "t": "nagaram"}', expectedOutput: 'true', isHidden: false, explanation: 'Valid anagram' },
      { input: '{"s": "rat", "t": "car"}', expectedOutput: 'false', isHidden: false, explanation: 'Different characters' },
      { input: '{"s": "a", "t": "a"}', expectedOutput: 'true', isHidden: false, explanation: 'Single character match' },
      { input: '{"s": "a", "t": "b"}', expectedOutput: 'false', isHidden: true, explanation: 'Single character mismatch' },
      { input: '{"s": "ab", "t": "a"}', expectedOutput: 'false', isHidden: true, explanation: 'Different lengths' },
      { input: '{"s": "listen", "t": "silent"}', expectedOutput: 'true', isHidden: true, explanation: 'Classic anagram' },
      { input: '{"s": "triangle", "t": "integral"}', expectedOutput: 'true', isHidden: true, explanation: 'Multi-syllable anagram' },
      { input: '{"s": "apple", "t": "pale"}', expectedOutput: 'false', isHidden: true, explanation: 'Missing repeat count' },
      { input: '{"s": "aabbcc", "t": "bbaacc"}', expectedOutput: 'true', isHidden: true, explanation: 'Multiple duplicates' },
      { input: '{"s": "zzzzza", "t": "azzzzz"}', expectedOutput: 'true', isHidden: true, explanation: 'Repeated prefix' }
    ]
  },

  // 3. Binary Search Target Index (Easy)
  {
    slug: 'binary-search',
    title: 'Binary Search Target Index',
    difficulty: 'EASY',
    category: 'Binary Search',
    acceptanceRate: 58.7,
    description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`.

If \`target\` exists, return its index. Otherwise, return \`-1\`.

You must write an algorithm with \`O(log n)\` runtime complexity.

### Example 1:
\`\`\`
Input: nums = [-1, 0, 3, 5, 9, 12], target = 9
Output: 4
Explanation: 9 exists in nums and its index is 4.
\`\`\`

### Example 2:
\`\`\`
Input: nums = [-1, 0, 3, 5, 9, 12], target = 2
Output: -1
Explanation: 2 does not exist in nums so return -1.
\`\`\`

### Constraints:
- \`1 <= nums.length <= 10^4\`
- \`-10^4 < nums[i], target < 10^4\`
- All the integers in \`nums\` are unique.
- \`nums\` is sorted in ascending order.`,
    hints: [
      'Maintain two pointers: left = 0, right = nums.length - 1.',
      'Compute mid = Math.floor(left + (right - left) / 2) to prevent potential 32-bit integer overflow.',
      'If nums[mid] === target return mid; if nums[mid] < target search right half (left = mid + 1); otherwise search left half (right = mid - 1).'
    ],
    solutionExplanation: `### Approach: Classical Iterative Bisection

#### Intuition
Because \`nums\` is strictly sorted in ascending order, inspecting the midpoint allows us to halve the search interval in every step, guaranteeing \`O(log N)\` runtime.

#### Complexity Analysis
- **Time Complexity**: \`O(log N)\`.
- **Space Complexity**: \`O(1)\` auxiliary memory.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function search(nums: number[], target: number): number {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}
\`\`\``,
    starterCode: {
      typescript: `function search(nums: number[], target: number): number {\n    // Write your solution here\n    return -1;\n}`,
      javascript: `function search(nums, target) {\n    // Write your solution here\n    return -1;\n}`,
      python: `class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        # Write your solution here\n        return -1`,
      java: `class Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n};`,
      go: `package main\n\nfunc search(nums []int, target int) []int {\n    // Write your solution here\n    return -1\n}`,
      rust: `impl Solution {\n    pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n        // Write your solution here\n        -1\n    }\n}`
    },
    testCases: [
      { input: '{"nums": [-1, 0, 3, 5, 9, 12], "target": 9}', expectedOutput: '4', isHidden: false, explanation: 'Present in right half' },
      { input: '{"nums": [-1, 0, 3, 5, 9, 12], "target": 2}', expectedOutput: '-1', isHidden: false, explanation: 'Target missing' },
      { input: '{"nums": [5], "target": 5}', expectedOutput: '0', isHidden: false, explanation: 'Single element hit' },
      { input: '{"nums": [5], "target": -5}', expectedOutput: '-1', isHidden: true, explanation: 'Single element miss' },
      { input: '{"nums": [2, 5], "target": 2}', expectedOutput: '0', isHidden: true, explanation: 'First element hit' },
      { input: '{"nums": [2, 5], "target": 5}', expectedOutput: '1', isHidden: true, explanation: 'Last element hit' },
      { input: '{"nums": [1, 3, 5, 7, 9, 11, 13, 15], "target": 1}', expectedOutput: '0', isHidden: true, explanation: 'Boundary left' },
      { input: '{"nums": [1, 3, 5, 7, 9, 11, 13, 15], "target": 15}', expectedOutput: '7', isHidden: true, explanation: 'Boundary right' },
      { input: '{"nums": [1, 3, 5, 7, 9, 11, 13, 15], "target": 8}', expectedOutput: '-1', isHidden: true, explanation: 'Intermediate miss' },
      { input: '{"nums": [-1000, -500, 0, 500, 1000], "target": 0}', expectedOutput: '2', isHidden: true, explanation: 'Zero target' }
    ]
  },

  // 4. Substring Window Unique Range (Medium)
  {
    slug: 'longest-substring-without-repeating-characters',
    title: 'Substring Window Unique Range',
    difficulty: 'MEDIUM',
    category: 'Sliding Window',
    acceptanceRate: 41.2,
    description: `Given a string \`s\`, find the length of the **longest substring** without duplicate characters.

A **substring** is a contiguous sequence of characters within a string.

### Example 1:
\`\`\`
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.
\`\`\`

### Example 2:
\`\`\`
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.
\`\`\`

### Example 3:
\`\`\`
Input: s = "pwwkew"
Output: 3
Explanation: The answer is "wke", with the length of 3.
Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.
\`\`\`

### Constraints:
- \`0 <= s.length <= 5 * 10^4\`
- \`s\` consists of English letters, digits, symbols and spaces.`,
    hints: [
      'Use a sliding window with left and right boundary pointers.',
      'Record the last seen index of each character in a map or lookup table.',
      'When character s[right] was seen inside the current window, advance left to lastSeen[s[right]] + 1.'
    ],
    solutionExplanation: `### Approach: Optimized Sliding Window with Last-Seen Index Map

#### Intuition
By recording the last seen index of each character, we can jump the left pointer directly past the previous occurrence instead of incrementing it step-by-step.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` single pass over the string.
- **Space Complexity**: \`O(min(M, N))\` where \`M\` is the character set size.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function lengthOfLongestSubstring(s: string): number {
  let maxLength = 0;
  let left = 0;
  const lastIndex = new Map<string, number>();

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (lastIndex.has(char) && lastIndex.get(char)! >= left) {
      left = lastIndex.get(char)! + 1;
    }
    lastIndex.set(char, right);
    maxLength = Math.max(maxLength, right - left + 1);
  }
  return maxLength;
}
\`\`\``,
    starterCode: {
      typescript: `function lengthOfLongestSubstring(s: string): number {\n    // Write your solution here\n    return 0;\n}`,
      javascript: `function lengthOfLongestSubstring(s) {\n    // Write your solution here\n    return 0;\n}`,
      python: `class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        # Write your solution here\n        return 0`,
      java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your solution here\n        return 0;\n    }\n}`,
      cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Write your solution here\n        return 0;\n    }\n};`,
      go: `package main\n\nfunc lengthOfLongestSubstring(s string) int {\n    // Write your solution here\n    return 0\n}`,
      rust: `impl Solution {\n    pub fn length_of_longest_substring(s: String) -> i32 {\n        // Write your solution here\n        0\n    }\n}`
    },
    testCases: [
      { input: '{"s": "abcabcbb"}', expectedOutput: '3', isHidden: false, explanation: 'Sample 1' },
      { input: '{"s": "bbbbb"}', expectedOutput: '1', isHidden: false, explanation: 'All identical' },
      { input: '{"s": "pwwkew"}', expectedOutput: '3', isHidden: false, explanation: 'Duplicate in middle' },
      { input: '{"s": ""}', expectedOutput: '0', isHidden: true, explanation: 'Empty string edge case' },
      { input: '{"s": " "}', expectedOutput: '1', isHidden: true, explanation: 'Single whitespace' },
      { input: '{"s": "au"}', expectedOutput: '2', isHidden: true, explanation: 'Two distinct' },
      { input: '{"s": "dvdf"}', expectedOutput: '3', isHidden: true, explanation: 'Resetting pointer window' },
      { input: '{"s": "abcdefghijklmnopqrstuvwxyz"}', expectedOutput: '26', isHidden: true, explanation: 'Full alphabet unique' },
      { input: '{"s": "tmmzuxt"}', expectedOutput: '5', isHidden: true, explanation: 'Overlapping window' },
      { input: '{"s": "abba"}', expectedOutput: '2', isHidden: true, explanation: 'Symmetric duplicate reset' }
    ]
  },

  // 5. Monotonic Temperature Trend (Medium)
  {
    slug: 'monotonic-temperature-trend',
    title: 'Monotonic Temperature Trend',
    difficulty: 'MEDIUM',
    category: 'Stack',
    acceptanceRate: 44.5,
    description: `Given an array of integers \`temperatures\` representing daily readings, return an array \`answer\` such that \`answer[i]\` is the number of days you have to wait after the \`i\`-th day to get a warmer temperature.

If there is no future day for which this is possible, keep \`answer[i] == 0\` instead.

### Example 1:
\`\`\`
Input: temperatures = [73, 74, 75, 71, 69, 72, 76, 73]
Output: [1, 1, 4, 2, 1, 1, 0, 0]
\`\`\`

### Example 2:
\`\`\`
Input: temperatures = [30, 40, 50, 60]
Output: [1, 1, 1, 0]
\`\`\`

### Example 3:
\`\`\`
Input: temperatures = [30, 60, 90]
Output: [1, 1, 0]
\`\`\`

### Constraints:
- \`1 <= temperatures.length <= 10^5\`
- \`30 <= temperatures[i] <= 100\``,
    hints: [
      'Iterate through the array and store day indices in a monotonic decreasing stack.',
      'Whenever the current day temperature exceeds temperatures[stack.top()], pop that previous day index and calculate the difference: currentDay - prevDay.',
      'Unresolved indices remaining in the stack naturally evaluate to 0 days wait.'
    ],
    solutionExplanation: `### Approach: Monotonic Decreasing Index Stack

#### Intuition
By storing candidate indices in a stack ordered from highest to lowest temperature, each day's temperature will resolve all preceding days that are strictly colder.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` since every index is pushed and popped at most once.
- **Space Complexity**: \`O(N)\` for the stack.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function dailyTemperatures(temperatures: number[]): number[] {
  const n = temperatures.length;
  const result = new Int32Array(n);
  const stack: number[] = [];

  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prevIdx = stack.pop()!;
      result[prevIdx] = i - prevIdx;
    }
    stack.push(i);
  }
  return Array.from(result);
}
\`\`\``,
    starterCode: {
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {\n    // Write your solution here\n    return [];\n}`,
      javascript: `function dailyTemperatures(temperatures) {\n    // Write your solution here\n    return [];\n}`,
      python: `class Solution:\n    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:\n        # Write your solution here\n        return []`,
      java: `class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        // Write your solution here\n        return {};\n    }\n};`,
      go: `package main\n\nfunc dailyTemperatures(temperatures []int) []int {\n    // Write your solution here\n    return []int{}\n}`,
      rust: `impl Solution {\n    pub fn daily_temperatures(temperatures: Vec<i32>) -> Vec<i32> {\n        // Write your solution here\n        vec![]\n    }\n}`
    },
    testCases: [
      { input: '{"temperatures": [73, 74, 75, 71, 69, 72, 76, 73]}', expectedOutput: '[1, 1, 4, 2, 1, 1, 0, 0]', isHidden: false, explanation: 'Standard fluctuation' },
      { input: '{"temperatures": [30, 40, 50, 60]}', expectedOutput: '[1, 1, 1, 0]', isHidden: false, explanation: 'Monotonically increasing' },
      { input: '{"temperatures": [30, 60, 90]}', expectedOutput: '[1, 1, 0]', isHidden: false, explanation: 'Step increases' },
      { input: '{"temperatures": [80, 70, 60, 50]}', expectedOutput: '[0, 0, 0, 0]', isHidden: true, explanation: 'Monotonically decreasing' },
      { input: '{"temperatures": [50]}', expectedOutput: '[0]', isHidden: true, explanation: 'Single day' },
      { input: '{"temperatures": [70, 70, 70]}', expectedOutput: '[0, 0, 0]', isHidden: true, explanation: 'Flat equal temperatures' },
      { input: '{"temperatures": [60, 61, 60, 62]}', expectedOutput: '[1, 2, 1, 0]', isHidden: true, explanation: 'Alternating peaks' },
      { input: '{"temperatures": [30, 30, 30, 80]}', expectedOutput: '[3, 2, 1, 0]', isHidden: true, explanation: 'Delayed warm jump' },
      { input: '{"temperatures": [90, 80, 70, 100]}', expectedOutput: '[3, 2, 1, 0]', isHidden: true, explanation: 'Long drop before peak' },
      { input: '{"temperatures": [35, 45, 35, 55, 35, 65]}', expectedOutput: '[1, 2, 1, 2, 1, 0]', isHidden: true, explanation: 'Sawtooth wave' }
    ]
  },

  // 6. Minimum Coins Exact Change (Medium)
  {
    slug: 'minimum-coins-exact-change',
    title: 'Minimum Coins Exact Change',
    difficulty: 'MEDIUM',
    category: 'Dynamic Programming',
    acceptanceRate: 39.1,
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.

You may assume that you have an infinite number of each kind of coin.

### Example 1:
\`\`\`
Input: coins = [1, 2, 5], amount = 11
Output: 3
Explanation: 11 = 5 + 5 + 1 (3 coins total)
\`\`\`

### Example 2:
\`\`\`
Input: coins = [2], amount = 3
Output: -1
\`\`\`

### Example 3:
\`\`\`
Input: coins = [1], amount = 0
Output: 0
\`\`\`

### Constraints:
- \`1 <= coins.length <= 12\`
- \`1 <= coins[i] <= 2^31 - 1\`
- \`0 <= amount <= 10^4\``,
    hints: [
      'Can you solve sub-problems for every sum from 1 up to amount?',
      'Let dp[i] be the minimum coins required to make sum i.',
      'For every coin c, if i >= c, dp[i] = min(dp[i], dp[i - c] + 1).'
    ],
    solutionExplanation: `### Approach: Bottom-Up Tabulation Dynamic Programming

#### Intuition
Greedy choices (picking largest coins first) fail on arbitrary denomination sets (e.g. \`coins = [1, 3, 4], amount = 6\` -> greedy gives \`4 + 1 + 1 = 3\`, but optimal is \`3 + 3 = 2\`). Bottom-up DP guarantees globally minimal coin counts.

#### Complexity Analysis
- **Time Complexity**: \`O(amount * C)\` where \`C\` is \`coins.length\`.
- **Space Complexity**: \`O(amount)\` table.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (i >= coin) {
        dp[i] = Math.min(dp[i], dp[i - coin] + 1);
      }
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}
\`\`\``,
    starterCode: {
      typescript: `function coinChange(coins: number[], amount: number): number {\n    // Write your solution here\n    return -1;\n}`,
      javascript: `function coinChange(coins, amount) {\n    // Write your solution here\n    return -1;\n}`,
      python: `class Solution:\n    def coinChange(self, coins: list[int], amount: int) -> int:\n        # Write your solution here\n        return -1`,
      java: `class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Write your solution here\n        return -1;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Write your solution here\n        return -1;\n    }\n};`,
      go: `package main\n\nfunc coinChange(coins []int, amount int) int {\n    // Write your solution here\n    return -1\n}`,
      rust: `impl Solution {\n    pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n        // Write your solution here\n        -1\n    }\n}`
    },
    testCases: [
      { input: '{"coins": [1, 2, 5], "amount": 11}', expectedOutput: '3', isHidden: false, explanation: '5+5+1' },
      { input: '{"coins": [2], "amount": 3}', expectedOutput: '-1', isHidden: false, explanation: 'Impossible odd sum' },
      { input: '{"coins": [1], "amount": 0}', expectedOutput: '0', isHidden: false, explanation: 'Zero amount' },
      { input: '{"coins": [1], "amount": 1}', expectedOutput: '1', isHidden: true, explanation: 'Single coin exact' },
      { input: '{"coins": [1, 3, 4, 5], "amount": 7}', expectedOutput: '2', isHidden: true, explanation: '3+4 or 5+2' },
      { input: '{"coins": [2, 5, 10, 1], "amount": 27}', expectedOutput: '4', isHidden: true, explanation: '10+10+5+2' },
      { input: '{"coins": [186, 419, 83, 408], "amount": 6249}', expectedOutput: '20', isHidden: true, explanation: 'Larger composite' },
      { input: '{"coins": [2, 4, 6], "amount": 15}', expectedOutput: '-1', isHidden: true, explanation: 'Even coins odd amount' },
      { input: '{"coins": [1], "amount": 100}', expectedOutput: '100', isHidden: true, explanation: 'Unit coins' },
      { input: '{"coins": [5, 10, 20], "amount": 55}', expectedOutput: '4', isHidden: true, explanation: '20+20+10+5' }
    ]
  },

  // 7. Reverse Linked Sublist (Medium)
  {
    slug: 'reverse-linked-sublist',
    title: 'Reverse Linked Sublist',
    difficulty: 'MEDIUM',
    category: 'Linked List',
    acceptanceRate: 46.8,
    description: `Given the array representation of a singly linked list and two integers \`left\` and \`right\` where \`left <= right\`, reverse the nodes of the list from position \`left\` to position \`right\`, and return the modified list.

Positions are **1-indexed**.

### Example 1:
\`\`\`
Input: head = [1, 2, 3, 4, 5], left = 2, right = 4
Output: [1, 4, 3, 2, 5]
\`\`\`

### Example 2:
\`\`\`
Input: head = [5], left = 1, right = 1
Output: [5]
\`\`\`

### Constraints:
- The number of nodes in the list is \`n\`.
- \`1 <= n <= 500\`
- \`-500 <= Node.val <= 500\`
- \`1 <= left <= right <= n\``,
    hints: [
      'Identify the sub-array slice from index left - 1 to right - 1.',
      'Reverse the slice in-place or return a new array with that range reversed.',
      'Make sure 1-indexing is properly adjusted to 0-indexing.'
    ],
    solutionExplanation: `### Approach: Sub-array Range Inversion

#### Intuition
In array/vector representation, the sublist between positions \`left\` and \`right\` corresponds to indices \`[left - 1, right - 1]\`. Using two pointers moving inward, swap the elements until the pointers cross.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` single pass.
- **Space Complexity**: \`O(1)\` auxiliary operations.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function reverseBetween(head: number[], left: number, right: number): number[] {
  const result = [...head];
  let l = left - 1;
  let r = right - 1;
  while (l < r) {
    const temp = result[l];
    result[l] = result[r];
    result[r] = temp;
    l++;
    r--;
  }
  return result;
}
\`\`\``,
    starterCode: {
      typescript: `function reverseBetween(head: number[], left: number, right: number): number[] {\n    // Write your solution here\n    return [];\n}`,
      javascript: `function reverseBetween(head, left, right) {\n    // Write your solution here\n    return [];\n}`,
      python: `class Solution:\n    def reverseBetween(self, head: list[int], left: int, right: int) -> list[int]:\n        # Write your solution here\n        return []`,
      java: `class Solution {\n    public int[] reverseBetween(int[] head, int left, int right) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> reverseBetween(vector<int>& head, int left, int right) {\n        // Write your solution here\n        return {};\n    }\n};`,
      go: `package main\n\nfunc reverseBetween(head []int, left int, right int) []int {\n    // Write your solution here\n    return []int{}\n}`,
      rust: `impl Solution {\n    pub fn reverse_between(head: Vec<i32>, left: i32, right: i32) -> Vec<i32> {\n        // Write your solution here\n        vec![]\n    }\n}`
    },
    testCases: [
      { input: '{"head": [1, 2, 3, 4, 5], "left": 2, "right": 4}', expectedOutput: '[1, 4, 3, 2, 5]', isHidden: false, explanation: 'Reverse middle range' },
      { input: '{"head": [5], "left": 1, "right": 1}', expectedOutput: '[5]', isHidden: false, explanation: 'Single element range' },
      { input: '{"head": [1, 2, 3], "left": 1, "right": 3}', expectedOutput: '[3, 2, 1]', isHidden: false, explanation: 'Reverse entire list' },
      { input: '{"head": [1, 2, 3, 4], "left": 1, "right": 2}', expectedOutput: '[2, 1, 3, 4]', isHidden: true, explanation: 'Reverse head' },
      { input: '{"head": [1, 2, 3, 4], "left": 3, "right": 4}', expectedOutput: '[1, 2, 4, 3]', isHidden: true, explanation: 'Reverse tail' },
      { input: '{"head": [10, 20, 30, 40, 50], "left": 3, "right": 3}', expectedOutput: '[10, 20, 30, 40, 50]', isHidden: true, explanation: 'No-op range left == right' },
      { input: '{"head": [-5, -4, -3, -2, -1], "left": 2, "right": 4}', expectedOutput: '[-5, -2, -3, -4, -1]', isHidden: true, explanation: 'Negatives' },
      { input: '{"head": [1, 2], "left": 1, "right": 2}', expectedOutput: '[2, 1]', isHidden: true, explanation: 'Two elements reverse' },
      { input: '{"head": [9, 8, 7, 6, 5], "left": 1, "right": 5}', expectedOutput: '[5, 6, 7, 8, 9]', isHidden: true, explanation: 'Descending to ascending' },
      { input: '{"head": [1, 1, 1, 2], "left": 1, "right": 3}', expectedOutput: '[1, 1, 1, 2]', isHidden: true, explanation: 'Duplicate values' }
    ]
  },

  // 8. Valid Binary Search Tree Invariant (Medium)
  {
    slug: 'validate-bst',
    title: 'Valid Binary Search Tree Invariant',
    difficulty: 'MEDIUM',
    category: 'Trees & DFS',
    acceptanceRate: 37.3,
    description: `Given the root array representation of a binary tree in level order (where \`null\` represents empty slots), determine if it is a valid binary search tree (BST).

A **valid BST** is defined as follows:
- The left subtree of a node contains only nodes with keys **strictly less than** the node's key.
- The right subtree of a node contains only nodes with keys **strictly greater than** the node's key.
- Both the left and right subtrees must also be binary search trees.

### Example 1:
\`\`\`
Input: root = [2, 1, 3]
Output: true
\`\`\`

### Example 2:
\`\`\`
Input: root = [5, 1, 4, null, null, 3, 6]
Output: false
Explanation: The root node's value is 5 but its right child's value is 4.
\`\`\`

### Constraints:
- The number of nodes in the tree is in the range \`[1, 10^4]\`.
- \`-2^31 <= Node.val <= 2^31 - 1\``,
    hints: [
      'Does verifying left < root and right > root suffice? What about sub-subtrees?',
      'Every node must satisfy a strict bounding interval: low < node.val < high.',
      'Initialize bounds with (-Infinity, +Infinity), then pass updated bounds to recursive child checks.'
    ],
    solutionExplanation: `### Approach: Bounded Interval Invariant via DFS

#### Intuition
A common mistake is checking only immediate parent-child pairs. Every node in the left subtree must be less than all of its ancestor boundaries. Maintaining \`(minLimit, maxLimit)\` bounds recursively enforces global BST validity.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` where \`N\` is total tree nodes.
- **Space Complexity**: \`O(H)\` recursion stack depth where \`H\` is tree height.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function isValidBST(root: (number | null)[]): boolean {
  if (!root || root.length === 0 || root[0] === null) return true;
  
  function validate(idx: number, low: number, high: number): boolean {
    if (idx >= root.length || root[idx] === null) return true;
    const val = root[idx] as number;
    if (val <= low || val >= high) return false;
    
    const leftIdx = 2 * idx + 1;
    const rightIdx = 2 * idx + 2;
    return validate(leftIdx, low, val) && validate(rightIdx, val, high);
  }

  return validate(0, -Infinity, Infinity);
}
\`\`\``,
    starterCode: {
      typescript: `function isValidBST(root: (number | null)[]): boolean {\n    // Write your solution here\n    return true;\n}`,
      javascript: `function isValidBST(root) {\n    // Write your solution here\n    return true;\n}`,
      python: `class Solution:\n    def isValidBST(self, root: list) -> bool:\n        # Write your solution here\n        return True`,
      java: `class Solution {\n    public boolean isValidBST(Integer[] root) {\n        // Write your solution here\n        return true;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValidBST(vector<int>& root) {\n        // Write your solution here\n        return true;\n    }\n};`,
      go: `package main\n\nfunc isValidBST(root []interface{}) bool {\n    // Write your solution here\n    return true\n}`,
      rust: `impl Solution {\n    pub fn is_valid_bst(root: Vec<Option<i32>>) -> bool {\n        // Write your solution here\n        true\n    }\n}`
    },
    testCases: [
      { input: '{"root": [2, 1, 3]}', expectedOutput: 'true', isHidden: false, explanation: 'Valid 3-node BST' },
      { input: '{"root": [5, 1, 4, null, null, 3, 6]}', expectedOutput: 'false', isHidden: false, explanation: 'Right child 4 < root 5' },
      { input: '{"root": [1]}', expectedOutput: 'true', isHidden: false, explanation: 'Single node tree' },
      { input: '{"root": [2, 2, 2]}', expectedOutput: 'false', isHidden: true, explanation: 'Strict inequality violation (duplicates)' },
      { input: '{"root": [10, 5, 15, null, null, 6, 20]}', expectedOutput: 'false', isHidden: true, explanation: 'Deep violation: 6 < 10 in right subtree' },
      { input: '{"root": [5, 4, 6, null, null, 3, 7]}', expectedOutput: 'false', isHidden: true, explanation: 'Right grandchild invalid' },
      { input: '{"root": [2147483647]}', expectedOutput: 'true', isHidden: true, explanation: 'Max 32-bit integer' },
      { input: '{"root": [-2147483648]}', expectedOutput: 'true', isHidden: true, explanation: 'Min 32-bit integer' },
      { input: '{"root": [3, 1, 5, 0, 2, 4, 6]}', expectedOutput: 'true', isHidden: true, explanation: 'Balanced 3-level BST' },
      { input: '{"root": [5, 3, 7, 2, 4, 6, 8]}', expectedOutput: 'true', isHidden: true, explanation: 'Full valid tree' }
    ]
  },

  // 9. Trapping Rainwater Elevation Grid (Hard)
  {
    slug: 'trapping-rainwater-elevation',
    title: 'Trapping Rainwater Elevation Grid',
    difficulty: 'HARD',
    category: 'Two Pointers & DP',
    acceptanceRate: 32.1,
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.

### Example 1:
\`\`\`
Input: height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
Output: 6
Explanation: The above elevation map can trap 6 units of rain water.
\`\`\`

### Example 2:
\`\`\`
Input: height = [4, 2, 0, 3, 2, 5]
Output: 9
\`\`\`

### Constraints:
- \`n == height.length\`
- \`1 <= n <= 2 * 10^4\`
- \`0 <= height[i] <= 10^5\``,
    hints: [
      'Water trapped above bar i is determined by: min(maxLeft, maxRight) - height[i].',
      'Can you compute this without O(N) extra space using two pointers moving toward each other?',
      'Maintain leftMax and rightMax: if leftMax < rightMax, the bottleneck is on the left; advance left and accumulate water.'
    ],
    solutionExplanation: `### Approach: Two-Pointer Converging Bottleneck

#### Intuition
Water height at position \`i\` is strictly bounded by the smaller of the maximum height to its left and the maximum height to its right:
\`water[i] = max(0, min(maxLeft, maxRight) - height[i])\`.

By using two pointers \`left\` and \`right\` starting from opposite ends and keeping running maxima \`leftMax\` and \`rightMax\`, whenever \`leftMax < rightMax\`, we know that \`leftMax\` is the true limiting barrier for the left pointer regardless of what happens in between.

#### Complexity Analysis
- **Time Complexity**: \`O(N)\` single traversal.
- **Space Complexity**: \`O(1)\` auxiliary memory.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function trap(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;

  while (left < right) {
    if (height[left] < height[right]) {
      if (height[left] >= leftMax) leftMax = height[left];
      else water += leftMax - height[left];
      left++;
    } else {
      if (height[right] >= rightMax) rightMax = height[right];
      else water += rightMax - height[right];
      right--;
    }
  }
  return water;
}
\`\`\``,
    starterCode: {
      typescript: `function trap(height: number[]): number {\n    // Write your solution here\n    return 0;\n}`,
      javascript: `function trap(height) {\n    // Write your solution here\n    return 0;\n}`,
      python: `class Solution:\n    def trap(self, height: list[int]) -> int:\n        # Write your solution here\n        return 0`,
      java: `class Solution {\n    public int trap(int[] height) {\n        // Write your solution here\n        return 0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Write your solution here\n        return 0;\n    }\n};`,
      go: `package main\n\nfunc trap(height []int) int {\n    // Write your solution here\n    return 0\n}`,
      rust: `impl Solution {\n    pub fn trap(height: Vec<i32>) -> i32 {\n        // Write your solution here\n        0\n    }\n}`
    },
    testCases: [
      { input: '{"height": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]}', expectedOutput: '6', isHidden: false, explanation: 'Standard elevation map' },
      { input: '{"height": [4, 2, 0, 3, 2, 5]}', expectedOutput: '9', isHidden: false, explanation: 'Deep valley' },
      { input: '{"height": [1]}', expectedOutput: '0', isHidden: false, explanation: 'Single bar' },
      { input: '{"height": [1, 2]}', expectedOutput: '0', isHidden: true, explanation: 'Two bars cannot trap' },
      { input: '{"height": [3, 0, 2, 0, 4]}', expectedOutput: '7', isHidden: true, explanation: 'Double depression' },
      { input: '{"height": [0, 0, 0]}', expectedOutput: '0', isHidden: true, explanation: 'Flat terrain' },
      { input: '{"height": [5, 4, 3, 2, 1]}', expectedOutput: '0', isHidden: true, explanation: 'Monotonically decreasing' },
      { input: '{"height": [1, 2, 3, 4, 5]}', expectedOutput: '0', isHidden: true, explanation: 'Monotonically increasing' },
      { input: '{"height": [2, 0, 2]}', expectedOutput: '2', isHidden: true, explanation: 'V-shape' },
      { input: '{"height": [5, 2, 1, 2, 1, 5]}', expectedOutput: '14', isHidden: true, explanation: 'Symmetric canyon' }
    ]
  },

  // 10. Word Ladder Shortest Transformation (Hard)
  {
    slug: 'word-ladder-transformation',
    title: 'Word Ladder Shortest Transformation',
    difficulty: 'HARD',
    category: 'Graphs & BFS',
    acceptanceRate: 28.4,
    description: `A **transformation sequence** from word \`beginWord\` to word \`endWord\` using a dictionary \`wordList\` is a sequence of words \`beginWord -> s_1 -> s_2 -> ... -> s_k\` such that:
- Every adjacent pair of words differs by exactly one letter.
- Every \`s_i\` for \`1 <= i <= k\` is in \`wordList\`. Note that \`beginWord\` does not need to be in \`wordList\`.
- \`s_k == endWord\`

Given two words, \`beginWord\` and \`endWord\`, and a dictionary \`wordList\`, return the **number of words** in the **shortest transformation sequence**, or \`0\` if no such sequence exists.

### Example 1:
\`\`\`
Input: beginWord = "hit", endWord = "cog", wordList = ["hot", "dot", "dog", "lot", "log", "cog"]
Output: 5
Explanation: One shortest transformation sequence is "hit" -> "hot" -> "dot" -> "dog" -> "cog", which is 5 words long.
\`\`\`

### Example 2:
\`\`\`
Input: beginWord = "hit", endWord = "cog", wordList = ["hot", "dot", "dog", "lot", "log"]
Output: 0
Explanation: The endWord "cog" is not in wordList, therefore there is no valid transformation sequence.
\`\`\`

### Constraints:
- \`1 <= beginWord.length <= 10\`
- \`endWord.length == beginWord.length\`
- \`1 <= wordList.length <= 5000\`
- \`wordList[i].length == beginWord.length\`
- \`beginWord\`, \`endWord\`, and \`wordList[i]\` consist of lowercase English letters.
- \`beginWord != endWord\`
- All the words in \`wordList\` are unique.`,
    hints: [
      'This problem maps directly to finding the shortest path in an unweighted graph. Use Breadth-First Search (BFS).',
      'Rather than comparing every pair of words in O(N^2), try substituting each letter of the current word with 26 letters and checking set membership in O(26 * L).',
      'Track visited words to avoid cycles. Return stepCount + 1 as soon as currentWord === endWord.'
    ],
    solutionExplanation: `### Approach: Level-Order Breadth-First Search (BFS)

#### Intuition
Because every transformation step costs 1 edge, the first time BFS touches \`endWord\`, it has proven the shortest possible path length.

Generating adjacent candidates by replacing each character with 'a' through 'z' takes \`O(L * 26)\` operations per word, which is vastly faster than scanning all \`N\` words in the dictionary.

#### Complexity Analysis
- **Time Complexity**: \`O(N * L^2)\` where \`N\` is dictionary size and \`L\` is word length.
- **Space Complexity**: \`O(N * L)\` for the queue and visited set.

#### Reference Implementation (TypeScript)
\`\`\`typescript
function ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
  const dict = new Set(wordList);
  if (!dict.has(endWord)) return 0;

  const queue: [string, number][] = [[beginWord, 1]];
  const visited = new Set<string>([beginWord]);

  while (queue.length > 0) {
    const [word, level] = queue.shift()!;
    if (word === endWord) return level;

    for (let i = 0; i < word.length; i++) {
      for (let c = 97; c <= 122; c++) {
        const char = String.fromCharCode(c);
        if (char === word[i]) continue;
        const nextWord = word.slice(0, i) + char + word.slice(i + 1);
        if (dict.has(nextWord) && !visited.has(nextWord)) {
          visited.add(nextWord);
          queue.push([nextWord, level + 1]);
        }
      }
    }
  }
  return 0;
}
\`\`\``,
    starterCode: {
      typescript: `function ladderLength(beginWord: string, endWord: string, wordList: string[]): number {\n    // Write your solution here\n    return 0;\n}`,
      javascript: `function ladderLength(beginWord, endWord, wordList) {\n    // Write your solution here\n    return 0;\n}`,
      python: `class Solution:\n    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:\n        # Write your solution here\n        return 0`,
      java: `class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Write your solution here\n        return 0;\n    }\n}`,
      cpp: `#include <string>\n#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Write your solution here\n        return 0;\n    }\n};`,
      go: `package main\n\nfunc ladderLength(beginWord string, endWord string, wordList []string) int {\n    // Write your solution here\n    return 0\n}`,
      rust: `impl Solution {\n    pub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {\n        // Write your solution here\n        0\n    }\n}`
    },
    testCases: [
      { input: '{"beginWord": "hit", "endWord": "cog", "wordList": ["hot", "dot", "dog", "lot", "log", "cog"]}', expectedOutput: '5', isHidden: false, explanation: 'Standard transformation: hit->hot->dot->dog->cog' },
      { input: '{"beginWord": "hit", "endWord": "cog", "wordList": ["hot", "dot", "dog", "lot", "log"]}', expectedOutput: '0', isHidden: false, explanation: 'endWord not in wordList' },
      { input: '{"beginWord": "a", "endWord": "c", "wordList": ["a", "b", "c"]}', expectedOutput: '2', isHidden: false, explanation: 'Single letter jump: a->c' },
      { input: '{"beginWord": "hot", "endWord": "dog", "wordList": ["hot", "dog"]}', expectedOutput: '0', isHidden: true, explanation: '2 letters diff, no intermediate' },
      { input: '{"beginWord": "hot", "endWord": "dog", "wordList": ["hot", "dot", "dog"]}', expectedOutput: '3', isHidden: true, explanation: 'Direct 3-step' },
      { input: '{"beginWord": "talk", "endWord": "tail", "wordList": ["talk", "task", "tank", "tail"]}', expectedOutput: '2', isHidden: true, explanation: '1-letter diff hit' },
      { input: '{"beginWord": "red", "endWord": "tax", "wordList": ["ted", "tex", "red", "tax", "tad", "den", "rex", "pee"]}', expectedOutput: '4', isHidden: true, explanation: 'Branching paths' },
      { input: '{"beginWord": "game", "endWord": "thee", "wordList": ["fame", "fate", "date", "gate", "thee", "gale"]}', expectedOutput: '0', isHidden: true, explanation: 'Unreachable goal' },
      { input: '{"beginWord": "lead", "endWord": "gold", "wordList": ["load", "goad", "gold"]}', expectedOutput: '4', isHidden: true, explanation: 'lead->load->goad->gold' },
      { input: '{"beginWord": "qa", "endWord": "sq", "wordList": ["si", "go", "se", "cm", "so", "ph", "mt", "db", "mb", "sb", "kr", "ln", "tm", "le", "av", "sm", "ar", "ci", "ca", "br", "ti", "ba", "to", "ra", "fa", "yo", "ow", "sn", "ya", "cr", "po", "fe", "ho", "ma", "re", "or", "rn", "au", "ur", "rh", "sr", "tc", "lt", "lo", "as", "fr", "nb", "yb", "if", "pb", "ge", "th", "pm", "rb", "sh", "co", "ga", "li", "ha", "hz", "no", "bi", "di", "hi", "qa", "pi", "os", "uh", "wm", "an", "me", "mo", "na", "la", "st", "er", "sc", "ne", "mn", "mi", "am", "ex", "pt", "io", "be", "fm", "ta", "tb", "ni", "mr", "pa", "he", "lr", "sq", "ye"]}', expectedOutput: '5', isHidden: true, explanation: '2-letter path network' }
    ]
  }
];

async function seedPhase2Problems() {
  console.log('=======================================================');
  console.log('🌱 NEXUS Phase 2: Seeding 10 Original Problems Bank');
  console.log('=======================================================\n');

  for (const prob of problemsData) {
    console.log(`Processing [${prob.difficulty}] ${prob.slug}: "${prob.title}"...`);

    const problem = await prisma.problem.upsert({
      where: { slug: prob.slug },
      update: {
        title: prob.title,
        difficulty: prob.difficulty,
        category: prob.category,
        acceptanceRate: prob.acceptanceRate,
        description: prob.description,
        solutionExplanation: prob.solutionExplanation,
        hints: JSON.stringify(prob.hints),
        starterCode: JSON.stringify(prob.starterCode),
      },
      create: {
        slug: prob.slug,
        title: prob.title,
        difficulty: prob.difficulty,
        category: prob.category,
        acceptanceRate: prob.acceptanceRate,
        description: prob.description,
        solutionExplanation: prob.solutionExplanation,
        hints: JSON.stringify(prob.hints),
        starterCode: JSON.stringify(prob.starterCode),
      },
    });

    // Replace test cases to guarantee parity with fresh dataset
    await prisma.problemTestCase.deleteMany({
      where: { problemId: problem.id },
    });

    for (const tc of prob.testCases) {
      await prisma.problemTestCase.create({
        data: {
          problemId: problem.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: tc.isHidden,
          explanation: tc.explanation,
        },
      });
    }

    console.log(`  ✓ Seeded with ${prob.testCases.length} test cases.`);
  }

  const totalCount = await prisma.problem.count();
  const totalTests = await prisma.problemTestCase.count();

  console.log('\n=======================================================');
  console.log(`✅ Completed: ${totalCount} problems, ${totalTests} test cases active in database`);
  console.log('=======================================================\n');
}

seedPhase2Problems()
  .catch((err) => {
    console.error('Failed to seed problems:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
