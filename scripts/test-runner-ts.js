const { executeTestCases } = require('../backend/src/lib/runner.ts');

async function testRunner() {
  console.log('Testing Runner...');

  const tsCode = `function twoSum(nums: number[], target: number): number[] {
    const map = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
      const complement = target - nums[i];
      if (map.has(complement)) {
        return [map.get(complement)!, i];
      }
      map.set(nums[i], i);
    }
    return [];
  }`;

  const testCases = [
    { input: '{"nums": [2, 7, 11, 15], "target": 9}', expectedOutput: '[0, 1]', isHidden: false },
    { input: '{"nums": [3, 2, 4], "target": 6}', expectedOutput: '[1, 2]', isHidden: false },
    { input: '{"nums": [3, 3], "target": 6}', expectedOutput: '[0, 1]', isHidden: true },
  ];

  const result = await executeTestCases(tsCode, 'typescript', testCases, true);
  console.log('Batch result:', JSON.stringify(result, null, 2));

  if (result.status === 'ACCEPTED' && result.passCount === 3) {
    console.log('✓ SUCCESS: Runner executed TypeScript solution and all testcases passed!');
  } else {
    console.error('✗ FAIL: Result status is', result.status);
    process.exit(1);
  }
}

testRunner().catch(console.error);
