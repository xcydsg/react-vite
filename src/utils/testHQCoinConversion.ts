// HQCoin单位转换测试工具

import { walletService } from '../services/wallet';

// 测试用例
const testCases = [
  {
    input: '0',
    expected: '0.00',
    description: '零余额'
  },
  {
    input: '1000000000000000000', // 1 Ether
    expected: '1.00',
    description: '1 HQCoin'
  },
  {
    input: '5000000000000000000', // 5 Ether
    expected: '5.00',
    description: '5 HQCoin'
  },
  {
    input: '100000000000000000', // 0.1 Ether
    expected: '0.10',
    description: '0.1 HQCoin'
  },
  {
    input: '10000000000000000', // 0.01 Ether
    expected: '0.01',
    description: '0.01 HQCoin'
  },
  {
    input: '1000000000000000', // 0.001 Ether
    expected: '< 0.01',
    description: '小于0.01的余额'
  },
  {
    input: '1234567890000000000', // 1.23456789 Ether
    expected: '1.23',
    description: '带小数的余额'
  }
];

// 运行测试
export const runHQCoinConversionTests = () => {
  console.log('开始HQCoin单位转换测试...');
  
  let passedTests = 0;
  let totalTests = testCases.length;
  
  testCases.forEach((testCase, index) => {
    const result = walletService.formatHQCoinBalance(testCase.input);
    const passed = result === testCase.expected;
    
    console.log(`测试 ${index + 1}: ${testCase.description}`);
    console.log(`  输入: ${testCase.input}`);
    console.log(`  期望: ${testCase.expected}`);
    console.log(`  实际: ${result}`);
    console.log(`  结果: ${passed ? '✅ 通过' : '❌ 失败'}`);
    console.log('---');
    
    if (passed) passedTests++;
  });
  
  console.log(`测试完成: ${passedTests}/${totalTests} 通过`);
  return { passed: passedTests, total: totalTests };
};

// 手动测试函数
export const testSpecificValue = (weiValue: string) => {
  const result = walletService.formatHQCoinBalance(weiValue);
  console.log(`Wei: ${weiValue} -> HQCoin: ${result}`);
  return result;
};
