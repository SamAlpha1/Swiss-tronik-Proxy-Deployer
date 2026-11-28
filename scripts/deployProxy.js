import hre from "hardhat";
import { upgrades } from "@openzeppelin/hardhat-upgrades";

async function main() {
  const rpcUrl = (process.env.SWTR_RPC_URL || "https://json-rpc.testnet.swisstronik.com/").trim();
  let parsedRpcUrl;
  try {
    parsedRpcUrl = new URL(rpcUrl);
  } catch {
    throw new Error("SWTR_RPC_URL must be a valid absolute HTTP(S) URL.");
  }
  if (!["http:", "https:"].includes(parsedRpcUrl.protocol) || !parsedRpcUrl.hostname
      || parsedRpcUrl.username || parsedRpcUrl.password || parsedRpcUrl.hash) {
    throw new Error("SWTR_RPC_URL must use HTTP(S), include a hostname, and omit credentials and fragments.");
  }

  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey || !/^0x[0-9a-fA-F]{64}$/.test(privateKey)) {
    throw new Error("PRIVATE_KEY must be a 32-byte 0x-prefixed hexadecimal key.");
  }

  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) {
    throw new Error("SWTR_CHAIN_ID must be a positive safe integer.");
  }

  const initialMessage = process.env.INITIAL_MESSAGE ?? "Hello from SamAlpha1";
  if (initialMessage.trim().length === 0) {
    throw new Error("INITIAL_MESSAGE must not be empty or whitespace-only.");
  }

  const connection = await hre.network.create();
  const { ethers } = connection;
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing deployment: connected chain ${network.chainId} does not match expected chain ${expectedChainId}`);
  }

  const upgradesApi = await upgrades(hre, connection);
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
