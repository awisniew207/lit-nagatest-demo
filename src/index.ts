import dotenv from "dotenv";
import { generatePrivateKey } from "viem/accounts";
import { getKernelClient } from "./utils/getKernelClient";
import { baseSepolia } from "viem/chains";
import { createAliceAccount, buildAccessControlConditions, encryptData } from "./alice";
import { createBobAccount } from "./bob";
import { generateRandomDataIdentifier } from "./utils/generateRandomDataIdentifier";
import { preProcess } from "./utils/preProcess";
import { postProcess } from "./utils/postProcess";
import { http, createWalletClient } from "viem"
import { createAuthManager, storagePlugins } from '@lit-protocol/auth';
import { 
  KernelVersionToAddressesMap, 
  KERNEL_V3_3 
} from "@zerodev/sdk/constants";
import { nagaTest } from "@lit-protocol/networks";
import { createLitClient } from "@lit-protocol/lit-client";
import { createAccBuilder } from "@lit-protocol/access-control-conditions";
import { setupPaymentManager, depositFunds } from "./paymentSetup";

dotenv.config();

async function main() {
  console.log("🚀 Lit Protocol Encrypt/Decrypt Demo");
  console.log("=====================================\n");
  const bundlerRpcUrl = process.env.BUNDLER_RPC_URL as string;
  const chain = baseSepolia;
  const contractAddress = process.env.CONTRACT_ADDRESS as `0x${string}`;
  const validationContractAddress = process.env.VALIDATION_ADDRESS as `0x${string}`;
  
  console.log("Environment variables:");
  console.log("  BUNDLER_RPC_URL:", bundlerRpcUrl);
  console.log("  CONTRACT_ADDRESS:", contractAddress);
  console.log("  VALIDATION_CONTRACT_ADDRESS:", validationContractAddress);

  let alicePrivateKey: `0x${string}`;
  let bobPrivateKey: `0x${string}`;

  if (process.env.ALICE_PRIVATE_KEY && process.env.BOB_PRIVATE_KEY) {
    alicePrivateKey = `0x${process.env.ALICE_PRIVATE_KEY}` as `0x${string}`;
    bobPrivateKey = `0x${process.env.BOB_PRIVATE_KEY}` as `0x${string}`;
    console.log("📋 Using private keys from environment variables\n");
  } else {
    alicePrivateKey = generatePrivateKey();
    bobPrivateKey = generatePrivateKey();
    console.log("🎲 Generated random private keys for demo\n");
  }

  const alice = createAliceAccount(alicePrivateKey);
  const aliceWalletClient = createWalletClient({
    account: alice,
    chain: baseSepolia,
    transport: http()
  });

  //FOR KEYPO: Creating signed authorization for Alice
  const kernelVersion = KERNEL_V3_3;
  const kernelAddresses = KernelVersionToAddressesMap[kernelVersion];
  const accountImplementationAddress = kernelAddresses.accountImplementationAddress;
  const authorization = await (alice as any).signAuthorization?.({
    contractAddress: accountImplementationAddress as `0x${string}`
  });
  const kernelClient = await getKernelClient(aliceWalletClient, baseSepolia, bundlerRpcUrl, authorization);
  console.log("✅ Kernel client created");
  console.log("🔑 Alice's kernel client:", kernelClient);
  
  const bob = createBobAccount(bobPrivateKey);

  console.log("\n🌐 Connecting to Lit Network...");
  const litClient = await createLitClient({ network: nagaTest });
  console.log("✅ Connected to Lit Network (naga-test)\n");
  
  // Setup Payment Manager for naga-test (Alice is the payer/sponsor)
  const paymentManager = await setupPaymentManager(litClient, alice);

  // Top up Alice's balance to ensure she can sponsor Bob
  const depositAmount = process.env.AUTO_DEPOSIT_AMOUNT_TSTLPX || "0.1";
  console.log(`\n💰 Ensuring Alice has sufficient funds to sponsor Bob (${depositAmount} tstLPX)...`);
  try {
    await depositFunds(paymentManager, depositAmount);
  } catch (error) {
    console.log("⚠️  Deposit may have failed, but continuing:", error instanceof Error ? error.message : error);
  }

  // Setup payment delegation - Alice sponsors Bob's operations
  console.log("\n💎 Setting up payment delegation...");

  // Set spending restrictions
  await paymentManager.setRestriction({
    totalMaxPrice: '1000000000000000000', // 1 ETH limit
    requestsPerPeriod: '100',
    periodSeconds: '3600', // 1 hour
  });
  console.log("✅ Restrictions set");

  // Delegate Bob to use Alice's funds
  await paymentManager.delegatePaymentsBatch({
    userAddresses: [bob.address],
  });
  console.log("✅ Bob delegated to use Alice's funds");

  const message = "Hello, my love! ❤️";
  const { dataOut, metadataOut } = await preProcess(message, "message", false);
  const dataIdentifier = generateRandomDataIdentifier(dataOut);
  //const accessControlConditions = buildAccessControlConditions(dataIdentifier, contractAddress, chain);
  // Build access control conditions
const builder = createAccBuilder();

const accessControlConditions = builder
  .requireWalletOwnership(bob.address)
  .on("ethereum")
  .and()
  .requireEthBalance("0", "=")
  .on("yellowstone")
  .build();
  //const encryptedData = await encryptData(litClient, dataOut, metadataOut, kernelClient, validationContractAddress, contractAddress, bob.address, bundlerRpcUrl, accessControlConditions, true);
  /*
  export async function encryptData(
  litClient: LitNodeClient,
  dataIn: Uint8Array,
  metadataIn: DataMetadata,
  walletClient: any,
  validationContractAddress: string,
  registryContractAddress: string,
  recipientAddress: string,
  bundlerRpcUrl: string,
  accs: any,
)*/
  const encryptedData = await encryptData(litClient, dataOut, metadataOut, aliceWalletClient, validationContractAddress, contractAddress, bob.address, bundlerRpcUrl, accessControlConditions, dataIdentifier);
  console.log("🔑 Encrypted data:", encryptedData);

  // Simple decryption using Lit client directly
  console.log("\n🔓 Bob attempts to decrypt...");
  
  const authManager = createAuthManager({
    storage: storagePlugins.localStorageNode({
      appName: "lit-newsdk-demo",
      networkName: "naga-test",
      storagePath: "./lit-auth-storage",
    }),
  });
  console.log("✅ Auth Manager created");
  console.log("🔑 Auth Manager:", authManager);
// Bob needs AuthContext for decryption
const authContext = await authManager.createEoaAuthContext({
  config: {
    account: bob as any,
  },
  authConfig: {
    domain: "localhost",
    statement: "Decrypt test data",
    expiration: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    resources: [
      ["access-control-condition-decryption", "*"],
      ["lit-action-execution", "*"],
    ],
  },
  litClient,
});
console.log("🔑 Data identifier:", dataIdentifier);
console.log("🔑 Access control conditions:", accessControlConditions);
console.log("🔑 Encrypted data:", encryptedData);
console.log("Bob's address:", bob.address);
console.log("Alice's address:", alice.address);
console.log("✅ Auth Context created");
console.log("🔑 Auth Context:", authContext);
// Bob decrypts data (requires AuthContext and payment for naga-test)
const decryptedResponse = await litClient.decrypt({
  data: encryptedData,
  unifiedAccessControlConditions: accessControlConditions,
  authContext: authContext,
  chain: "ethereum",
  userMaxPrice: 1000000000000000000n, // 1 tstLPX in wei as safety limit
});
//const postProcessData = postProcess(decryptedResponse.decryptedData, encryptedData.metadata, true);

  console.log("\n🎉 Lit Protocol Demo completed successfully!");
  console.log("=====================================");
  console.log("Summary:");
  console.log("  - Alice encrypted:", message);
  console.log("  - Bob decrypted:", decryptedResponse.decryptedData);
  console.log("  - Alice's address:", alice.address);
  console.log("  - Bob's address:", bob.address);

  await litClient.disconnect();
  console.log("\n👋 Disconnected from Lit Network");
}

main().catch((error) => {
  console.error("\n❌ Error running demo:", error);
  process.exit(1);
});