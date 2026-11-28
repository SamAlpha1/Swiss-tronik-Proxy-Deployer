import hre from "hardhat";

async function main() {
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) {
    throw new Error("SWTR_CHAIN_ID must be a positive safe integer.");
  }
  const { ethers } = await hre.network.create();
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing write: connected chain ${network.chainId} does not match expected chain ${expectedChainId}.`);
  }
  const address = process.env.PROXY_ADDRESS;
  if (!address || !ethers.isAddress(address)) {
    throw new Error("PROXY_ADDRESS must be a valid EVM address.");
  }
  const nextMessage = process.env.MESSAGE;
  if (!nextMessage || !nextMessage.trim()) throw new Error("MESSAGE must not be empty or whitespace-only.");
  const contract = await ethers.getContractAt("MessageStore", address);
  const tx = await contract.setMessage(nextMessage);
  console.log("Transaction:", tx.hash);
  const receipt = await tx.wait();
  if (!receipt || receipt.status !== 1) {
    throw new Error("Message update transaction did not succeed.");
  }
  console.log("Message updated");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
