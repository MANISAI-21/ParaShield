const hre = require("hardhat");

async function main() {
  // hre.ethers comes from Hardhat runtime
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying with:", deployer.address);

  const AccessLog = await hre.ethers.getContractFactory("AccessLog");
  const accessLog = await AccessLog.deploy();

  await accessLog.deployed();

  console.log("AccessLog deployed to:", accessLog.address);
  console.log("Owner:", await accessLog.owner());
}

main().catch((err) => {
  console.error("Deploy script error:", err);
  process.exit(1);
});
