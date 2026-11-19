const ts = require('typescript');

const code = `function twoSum(nums: number[], target: number): number[] {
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

const js = ts.transpileModule(code, {
  compilerOptions: { target: ts.ScriptTarget.ES2020 }
}).outputText;

console.log('Transpiled:\n', js);
const fn = new Function(js + '\nreturn twoSum;')();
console.log('Output:', fn([2, 7, 11, 15], 9));
