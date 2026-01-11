import { ethers } from "hardhat";

async function main() {
  console.log("🚀 开始部署 CampusCharity 合约...");

  // 1. 获取部署者的钱包信息
  const [deployer] = await ethers.getSigners();
  console.log("部署账户地址:", deployer.address);
  
  // 检查账户余额
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", ethers.formatEther(balance), "ETH");

  if (balance === 0n) {
    throw new Error("❌ 账户余额不足！请先去 Sepolia 水龙头领水。");
  }

  // 2. 获取合约工厂
  const CampusCharity = await ethers.getContractFactory("CampusCharity");

  // 3. 发送部署交易
  // 注意：这里可能会等待几秒到几分钟，取决于网络拥堵情况
  const charity = await CampusCharity.deploy();

  console.log("⏳ 等待交易确认中...");
  
  // 4. 等待合约在链上确认
  await charity.waitForDeployment();

  const address = await charity.getAddress();
  
  console.log("---------------------------------------------");
  console.log("✅ 部署成功！");
  console.log("📜 合约地址 (Contract Address):", address);
  console.log("---------------------------------------------");
  console.log("👉 请把这个地址复制下来，保存到前端和后端的配置文件中！");
}

// 运行主函数并处理错误
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});