import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { ethers } from "ethers";

dotenv.config();

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    const ARTIFACT_PATH = path.resolve(__dirname, "../artifacts/contracts/AccessLog.sol/AccessLog.json");

    if (!fs.existsSync(ARTIFACT_PATH)) {
        console.error("Artifact not found at:", ARTIFACT_PATH);
        process.exit(1);
    }

    const artifact = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
    const abi = artifact.abi;
    const bytecode = artifact.bytecode;

    // Provider using ethers v6
    const RPC = process.env.ETH_PROVIDER_URL || "http://127.0.0.1:8545";
    const provider = new ethers.JsonRpcProvider(RPC);

    // Hardhat dev private key
    const DEFAULT_LOCAL_PK = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
    const PRIVATE_KEY = process.env.PRIVATE_KEY || DEFAULT_LOCAL_PK;

    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    console.log("Deploying with wallet address:", wallet.address);

    // ethers v6 deployment
    const factory = new ethers.ContractFactory(abi, bytecode, wallet);
    const contract = await factory.deploy();

    // Wait for mining
    await contract.waitForDeployment();

    console.log("AccessLog deployed to:", await contract.getAddress());

    // owner() call may work
    try {
        const owner = await contract.owner();
        console.log("Owner:", owner);
    } catch (e) {
        console.log("Owner function unavailable");
    }
}

main().catch((err) => {
    console.error("Deploy failed:", err);
    process.exit(1);
});
