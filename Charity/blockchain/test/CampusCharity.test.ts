import { expect } from "chai";
import { ethers } from "hardhat";
import { CampusCharity } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("CampusCharity System", function () {
  let charity: CampusCharity;
  let admin: HardhatEthersSigner;
  let student: HardhatEthersSigner;
  let donor: HardhatEthersSigner;

  // 每次测试前都会运行这个
  beforeEach(async function () {
    // 1. 获取模拟账户
    [admin, student, donor] = await ethers.getSigners();

    // 2. 部署合约
    const Factory = await ethers.getContractFactory("CampusCharity");
    charity = await Factory.deploy();
    await charity.waitForDeployment();
  });

  it("Should execute the full lifecycle: Create -> Review -> Donate -> Withdraw", async function () {
    // --- Step 1: 学生发起求助 ---
    const target = ethers.parseEther("10"); // 10 ETH
    // 获取当前区块时间 + 1小时
    const block = await ethers.provider.getBlock("latest");
    const deadline = (block?.timestamp || 0) + 3600;
    
    await charity.connect(student).createCampaign(target, deadline, "QmHash...");
    
    // 验证状态是否为 Pending (0)
    const c1 = await charity.campaigns(1);
    expect(c1.status).to.equal(0n); 

    // --- Step 2: 管理员审核通过 ---
    await charity.connect(admin).reviewCampaign(1, 1n); // 1 = Active
    
    const c2 = await charity.campaigns(1);
    expect(c2.status).to.equal(1n);

    // --- Step 3: 爱心人士捐款 ---
    const donateAmount = ethers.parseEther("5");
    await charity.connect(donor).donate(1, { value: donateAmount });

    // 验证合约余额增加
    const contractBalance = await ethers.provider.getBalance(await charity.getAddress());
    expect(contractBalance).to.equal(donateAmount);

    // --- Step 4: 学生申请提现 ---
    const withdrawAmount = ethers.parseEther("2");
    await charity.connect(student).requestWithdraw(1, withdrawAmount, "Surgery Fee");

    // --- Step 5: 管理员批准拨款 ---
    // 记录学生之前的余额
    const balanceBefore = await ethers.provider.getBalance(student.address);

    await charity.connect(admin).approveWithdraw(1); // 批准请求 ID 1

    // 记录学生之后的余额
    const balanceAfter = await ethers.provider.getBalance(student.address);

    // 验证：余额确实增加了 (约为 2 ETH)
    expect(balanceAfter).to.be.gt(balanceBefore);
  });
});