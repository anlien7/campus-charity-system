1.基于区块链的可监管慈善系统设计与实现

2.近年来，中国慈善事业的快速发展带来了许多问题，现有的慈善管理系统是中心化的、慈善募捐过程不透明的，这导致了难以获得捐赠者的信任和捐赠。
区块链的可信计算模型为解决上述问题提供了新思路。本文采区块链平台实现了可监管慈善系统，制定了慈善项目发起、捐款、执行的智能合约，保证捐款
流向可追溯。最后，性能测试表明，该系统能够满足应用要求。

3.技术栈要求：
智能合约：solidity
框架：harghat
测试网：sepolia
前端框架：vue3
ui库：tailwind css
web3交互库：etners.js
储存：ipfs+postgresql

启动：
前端：admin，users：        npm run dev
后端：backend               npm run start:dev
中间件和合约：blockchain    npx hardhat node

