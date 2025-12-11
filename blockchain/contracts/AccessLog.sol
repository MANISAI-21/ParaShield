// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

/**
 * Minimal Ownable implementation (self-contained) to avoid OpenZeppelin constructor mismatch
 * in local dev. In production prefer the official OpenZeppelin contracts.
 */
contract OwnableLite {
    address public owner;
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), owner);
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Ownable: caller is not the owner");
        _;
    }

    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Ownable: new owner is zero address");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }
}

/**
 * AccessLog - minimal privacy-first audit logger for ParaShield
 * Only the owner can call logAccess. We emit an event only (no on-chain storage).
 */
contract AccessLog is OwnableLite {
    // decision: 0=ALLOW, 1=MFA_REQUIRED, 2=BLOCKED
    event AccessLogged(bytes32 indexed userHash, uint16 riskScore, uint8 decision, uint256 timestamp);

    constructor() OwnableLite() {}

    function logAccess(
        bytes32 userHash,
        uint16 riskScore,
        uint8 decision,
        uint256 timestamp
    ) external onlyOwner returns (bool) {
        require(riskScore <= 100, "riskScore>100");
        require(decision <= 2, "invalid decision");
        emit AccessLogged(userHash, riskScore, decision, timestamp);
        return true;
    }
}
