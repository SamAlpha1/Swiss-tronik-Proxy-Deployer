import hre from "hardhat";
import { upgrades } from "@openzeppelin/hardhat-upgrades";

async function main() {
  const connection = await hre.network.create();
  const { ethers } = connection;
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing deployment: connected chain ${network.chainId} does not match expected chain ${expectedChainId}`);
  }
  if (!process.env.PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY is required for proxy deployment");
  }
  const upgradesApi = await upgrades(hre, connection);

  const initialMessage = process.env.INITIAL_MESSAGE || "Hello from SamAlpha1";
  const Factory = await ethers.getContractFactory("MessageStore");
  const proxy = await upgradesApi.deployProxy(Factory, [initialMessage], {
    initializer: "initialize",
    kind: "uups"
  });
  await proxy.waitForDeployment();
  console.log("Proxy address:", await proxy.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
