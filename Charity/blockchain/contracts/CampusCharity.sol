// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract CampusCharity is AccessControl, ReentrancyGuard {
    
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    enum CampaignStatus { Pending, Active, Rejected, Completed }

    struct Campaign {
        uint256 id;
        address payable creator;     // 管理员(部署者)
        address payable beneficiary; // 👈 新增：真正的受助人(学生钱包)
        uint256 targetAmount;
        uint256 raisedAmount;
        uint256 deadline;
        string contentCID;
        CampaignStatus status;
        bool exists;
    }

    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
        uint256 campaignId;
    }

    struct WithdrawRequest {
        uint256 id;
        uint256 campaignId;
        address payable applicant;
        uint256 amount;
        string reason;
        bool isApproved;
        bool isProcessed;
    }

    uint256 public campaignCount;
    uint256 public requestCount;
    
    mapping(uint256 => Campaign) public campaigns;
    mapping(address => Donation[]) public userDonations;
    WithdrawRequest[] public withdrawRequests;

    event CampaignCreated(uint256 indexed id, address indexed beneficiary, string contentCID);
    event DonationReceived(uint256 indexed id, address indexed donor, uint256 amount);
    event WithdrawApproved(uint256 indexed requestId, uint256 amount, address indexed beneficiary);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    // 👇 修改了：增加 _beneficiary 参数
    function createCampaign(
        uint256 _targetAmount, 
        uint256 _deadline, 
        string memory _contentCID,
        address _beneficiary // 👈 传入学生钱包地址
    ) external {
        require(_deadline > block.timestamp, "Future deadline needed");
        require(_beneficiary != address(0), "Invalid beneficiary wallet"); // 必须是有效地址

        campaignCount++;
        Campaign storage c = campaigns[campaignCount];
        c.id = campaignCount;
        c.creator = payable(msg.sender); // 操作上链的人(管理员)
        c.beneficiary = payable(_beneficiary); // 👈 记录钱归谁
        c.targetAmount = _targetAmount;
        c.deadline = _deadline;
        c.contentCID = _contentCID;
        c.status = CampaignStatus.Pending;
        c.exists = true;
        
        emit CampaignCreated(campaignCount, _beneficiary, _contentCID);
    }

    // 👇👇👇 新增：受益人直接提现函数 (为了配合前端按钮)
    function withdraw(uint256 _id) external nonReentrant {
        Campaign storage c = campaigns[_id];
        
        // 1. 安全检查
        require(msg.sender == c.beneficiary, "Only beneficiary can withdraw"); // 只有受益人本人能提
        require(c.raisedAmount > 0, "No funds to withdraw"); // 余额必须大于0
        // 如果你需要限制只有Active状态才能提，取消下面注释
        // require(c.status == CampaignStatus.Active, "Project not active"); 

        // 2. 记录金额并清零 (防止重入攻击)
        uint256 amountToTransfer = c.raisedAmount;
        c.raisedAmount = 0;

        // 3. 转账
        (bool sent, ) = c.beneficiary.call{value: amountToTransfer}("");
        require(sent, "Ether transfer failed");

        // 4. (可选) 触发一个提现事件，这里复用WithdrawApproved或新建一个
        // emit WithdrawApproved(_id, amountToTransfer, msg.sender); 
    }

    function reviewCampaign(uint256 _id, CampaignStatus _status) external onlyRole(ADMIN_ROLE) {
        require(campaigns[_id].exists, "Not found");
        campaigns[_id].status = _status;
    }

    function donate(uint256 _id) external payable nonReentrant {
        Campaign storage c = campaigns[_id];
        require(c.status == CampaignStatus.Active, "Not active");
        require(block.timestamp < c.deadline, "Expired");
        
        c.raisedAmount += msg.value;
        userDonations[msg.sender].push(Donation(msg.sender, msg.value, block.timestamp, _id));
        
        emit DonationReceived(_id, msg.sender, msg.value);
    }

    // 申请提现 (可以是管理员发起，也可以是学生发起，这里不做限制，因为最后钱只能去学生那里)
    function requestWithdraw(uint256 _id, uint256 _amount, string memory _reason) external {
        Campaign storage c = campaigns[_id];
        require(c.raisedAmount >= _amount, "Insufficient funds");
        
        requestCount++;
        withdrawRequests.push(WithdrawRequest(requestCount, _id, payable(msg.sender), _amount, _reason, false, false));
    }

    // 批准提现 (最关键的一步)
    function approveWithdraw(uint256 _reqId) external onlyRole(ADMIN_ROLE) nonReentrant {
        WithdrawRequest storage req = withdrawRequests[_reqId - 1];
        require(!req.isProcessed, "Processed");
        
        Campaign storage c = campaigns[req.campaignId];
        
        req.isApproved = true;
        req.isProcessed = true;
        c.raisedAmount -= req.amount; 

        // 👇👇👇 核心修改：钱强制转给 beneficiary (学生)，而不是 req.applicant (申请人)
        (bool sent, ) = c.beneficiary.call{value: req.amount}("");
        require(sent, "Transfer failed");
        
        emit WithdrawApproved(_reqId, req.amount, c.beneficiary);
    }
}