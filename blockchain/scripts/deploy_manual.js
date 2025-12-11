// deploy_manual.js
// Deploy AccessLog contract using ethers directly (no Hardhat runtime required).
// Usage: node scripts/deploy_manual.js
// It reads artifact from ../artifacts/contracts/AccessLog.sol/AccessLog.json

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
require("dotenv").config();

async function main() {
  try {
    const ARTIFACT_PATH = path.resolve(__dirname, "../artifacts/contracts/AccessLog.sol/AccessLog.json");

    if (!fs.existsSync(ARTIFACT_PATH)) {
      console.error("Artifact not found at:", ARTIFACT_PATH);
      process.exit(1);
    }

    const artifact = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
    const abi = artifact.abi;
    const bytecode = artifact.bytecode;

    // Provider is your local Hardhat node
    const RPC = process.env.ETH_PROVIDER_URL || "http://127.0.0.1:8545";
    const provider = new ethers.providers.JsonRpcProvider(RPC);

    // PRIVATE_KEY: either from env or default first hardhat dev key
    const DEFAULT_LOCAL_PK = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
    const PRIVATE_KEY = (process.env.PRIVATE_KEY && process.env.PRIVATE_KEY.length > 0) ? process.env.PRIVATE_KEY : DEFAULT_LOCAL_PK;

    if (!PRIVATE_KEY || PRIVATE_KEY.length < 10) {
      console.error("No PRIVATE_KEY supplied. Set PRIVATE_KEY in .env or in environment.");
      process.exit(1);
    }

    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    console.log("Deploying with wallet address:", wallet.address);
    const factory = new ethers.ContractFactory(abi, bytecode, wallet);

    const txResp = await factory.deploy(); // send deploy tx
    console.log("Transaction hash:", txResp.deployTransaction.hash);
    const contract = await txResp.deployed(); // wait for mining
    console.log("AccessLog deployed to:", contract.address);

    // call public owner() to verify ownership
    try {
      const owner = await contract.owner();
      console.log("Owner:", owner);
    } catch (e) {
      console.warn("Could not read owner() from contract (maybe owner is not exposed):", e.message || e);
    }

    process.exit(0);
  } catch (err) {
    console.error("Deploy failed:", err);
    process.exit(1);
  }
}

main();
