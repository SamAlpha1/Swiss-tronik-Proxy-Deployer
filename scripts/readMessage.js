import hre from "hardhat";

async function main() {
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) {
    throw new Error("SWTR_CHAIN_ID must be a positive safe integer.");
  }
  const { ethers } = await hre.network.create();
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing read: connected chain ${network.chainId} does not match expected chain ${expectedChainId}.`);
  }
  const address = process.env.PROXY_ADDRESS;
  if (!address || !ethers.isAddress(address)) {
    throw new Error("PROXY_ADDRESS must be a valid EVM address.");
  }
  const contract = await ethers.getContractAt("MessageStore", address);
  console.log(await contract.getMessage());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
