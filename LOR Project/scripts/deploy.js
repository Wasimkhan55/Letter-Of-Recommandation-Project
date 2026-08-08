const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const LoRRecommendation = await hre.ethers.getContractFactory(
    "LoRRecommendation"
  );
  const contract = await LoRRecommendation.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("LoRRecommendation deployed to:", address);
  console.log(
    "View on Etherscan (Sepolia):",
    `https://sepolia.etherscan.io/address/${address}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
