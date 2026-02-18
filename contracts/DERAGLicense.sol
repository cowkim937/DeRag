// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title DERAGLicense
 * @dev ERC1155 implementation for Decentralized RAG Marketplace.
 *      Uses a linear bonding curve for pricing knowledge licenses.
 */
contract DERAGLicense is ERC1155, Ownable, ReentrancyGuard {
    using Strings for uint256;

    // Structure for Bonding Curve parameters
    struct KnowledgeBase {
        address provider;
        string contentCID;
        uint256 startPrice;
        uint256 k; // Slope of the curve
        uint256 supply;
        bool active;
    }

    // Mapping from Token ID to KnowledgeBase details
    mapping(uint256 => KnowledgeBase) public knowledgeBases;
    uint256 public nextTokenId;

    // Fees
    uint256 public constant PLATFORM_FEE_BPS = 500; // 5%
    uint256 public constant PROVIDER_FEE_BPS = 500; // 5% (Example distribution)
    address public platformTreasury;

    event KnowledgeBaseCreated(uint256 indexed id, address indexed provider, string contentCID);
    event LicenseBought(uint256 indexed id, address indexed buyer, uint256 amount, uint256 price, uint256 fee);
    event LicenseSold(uint256 indexed id, address indexed seller, uint256 amount, uint256 refund, uint256 fee);

    constructor(address _platformTreasury) ERC1155("") Ownable(msg.sender) {
        platformTreasury = _platformTreasury;
    }

    /**
     * @dev Create a new Knowledge Base with bonding curve parameters.
     * @param _contentCID IPFS CID of the knowledge metadata.
     * @param _startPrice Starting price of the first license (in wei).
     * @param _k Slope of the linear bonding curve (in wei).
     */
    function createKnowledgeBase(string memory _contentCID, uint256 _startPrice, uint256 _k) external {
        uint256 id = nextTokenId;
        knowledgeBases[id] = KnowledgeBase({
            provider: msg.sender,
            contentCID: _contentCID,
            startPrice: _startPrice,
            k: _k,
            supply: 0,
            active: true
        });

        emit KnowledgeBaseCreated(id, msg.sender, _contentCID);
        nextTokenId++;
    }

    /**
     * @dev Calculate the cost to buy `amount` tokens at current supply.
     *      Linear Curve: Price(x) = startPrice + k * x
     *      Cost = Integral from supply to supply+amount
     */
    function getBuyPrice(uint256 id, uint256 amount) public view returns (uint256) {
        KnowledgeBase memory kb = knowledgeBases[id];
        require(kb.active, "Knowledge Base not active");
        
        uint256 s = kb.supply;
        uint256 n = amount;
        
        // Integral of (S + kx) dx = Sx + 0.5 * k * x^2
        // Cost = (S * n) + (k * (2s + n - 1) * n) / 2
        // Note: Using discrete sum for cleaner integer math on blockchain helps, 
        //       but integral approximation is standard for continuous.
        //       Discrete sum of arithmetic progression:
        //       Sum = n/2 * (2*first_term + (n-1)*d)
        //       First term price = S + k * s
        //       Last term price = S + k * (s + n - 1)
        
        uint256 firstPrice = kb.startPrice + (kb.k * s);
        uint256 lastPrice = kb.startPrice + (kb.k * (s + n - 1));
        
        // Sum of arithmetic series
        uint256 basePrice = (n * (firstPrice + lastPrice)) / 2;
        return basePrice;
    }

    /**
     * @dev Calculate the refund for selling `amount` tokens.
     */
    function getSellPrice(uint256 id, uint256 amount) public view returns (uint256) {
        KnowledgeBase memory kb = knowledgeBases[id];
        require(kb.active, "Knowledge Base not active");
        require(kb.supply >= amount, "Insufficient supply");
        
        uint256 s = kb.supply;
        uint256 n = amount;
        
        // Selling means integrating backwards from s to s-n
        // First term to sell (current supply - 1): S + k * (s - 1)
        // Last term to sell (supply - n): S + k * (s - n)
        
        uint256 lastPriceSold = kb.startPrice + (kb.k * (s - 1));
        uint256 firstPriceSold = kb.startPrice + (kb.k * (s - n));
        
        uint256 baseRefund = (n * (firstPriceSold + lastPriceSold)) / 2;
        return baseRefund;
    }


    /**
     * @dev Buy licenses for a specific knowledge base.
     */
    function buyLicense(uint256 id, uint256 amount) external payable nonReentrant {
        uint256 basePrice = getBuyPrice(id, amount);
        
        // Calculate Fees
        uint256 platformFee = (basePrice * PLATFORM_FEE_BPS) / 10000;
        uint256 providerFee = (basePrice * PROVIDER_FEE_BPS) / 10000;
        uint256 totalPrice = basePrice + platformFee + providerFee;
        
        require(msg.value >= totalPrice, "Insufficient payment");

        // Update Supply
        knowledgeBases[id].supply += amount;

        // Transfers
        // Base price stays in contract (Reserve)
        // Fees distributed
        payable(platformTreasury).transfer(platformFee);
        payable(knowledgeBases[id].provider).transfer(providerFee);
        
        // Refund excess
        if (msg.value > totalPrice) {
            payable(msg.sender).transfer(msg.value - totalPrice);
        }

        _mint(msg.sender, id, amount, "");
        emit LicenseBought(id, msg.sender, amount, basePrice, platformFee + providerFee);
    }

    /**
     * @dev Sell licenses back to the bonding curve.
     */
    function sellLicense(uint256 id, uint256 amount) external nonReentrant {
        require(balanceOf(msg.sender, id) >= amount, "Insufficient license balance");
        
        uint256 baseRefund = getSellPrice(id, amount);
        
        // Calculate Fees (Deducted from refund)
        uint256 platformFee = (baseRefund * PLATFORM_FEE_BPS) / 10000;
        uint256 providerFee = (baseRefund * PROVIDER_FEE_BPS) / 10000;
        uint256 totalRefund = baseRefund - platformFee - providerFee;

        // Update Supply
        knowledgeBases[id].supply -= amount;
        
        // Burn Tokens
        _burn(msg.sender, id, amount);
        
        // Distribute Fees from the Reserve (part of the baseRefund logic)
        // Wait: The baseRefund comes FROM the reserve.
        // Fees need to be paid TO the platform/provider.
        // So we take `baseRefund` from Reserve. `totalRefund` goes to User. `fees` go to Platform/Provider.
        // Total Out from Reserve = baseRefund.
        
        payable(msg.sender).transfer(totalRefund);
        payable(platformTreasury).transfer(platformFee);
        payable(knowledgeBases[id].provider).transfer(providerFee);
        
        emit LicenseSold(id, msg.sender, amount, totalRefund, platformFee + providerFee);
    }

    /**
     * @dev URI override for dynamic metadata.
     */
    function uri(uint256 id) public view override returns (string memory) {
        return string(abi.encodePacked("ipfs://", knowledgeBases[id].contentCID));
    }
    
    function setPlatformTreasury(address _treasury) external onlyOwner {
        platformTreasury = _treasury;
    }
}
