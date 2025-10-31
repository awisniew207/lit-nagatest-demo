import dotenv from "dotenv";
import { createWalletClient, http, publicActions } from "viem";
import { baseSepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

dotenv.config();

async function debugValidation() {
  const contractAddress = process.env.CONTRACT_ADDRESS as `0x${string}`;
  const validationAddress = process.env.VALIDATION_ADDRESS as `0x${string}`;
  const alicePrivateKey = `0x${process.env.ALICE_PRIVATE_KEY}` as `0x${string}`;
  
  const alice = privateKeyToAccount(alicePrivateKey);
  const client = createWalletClient({
    account: alice,
    chain: baseSepolia,
    transport: http()
  }).extend(publicActions);

  console.log("🔍 Debugging validation contract...");
  console.log("Registry Contract Address:", contractAddress);
  console.log("Validation Contract Address:", validationAddress);
  console.log("Alice's Address:", alice.address);

  // Check if validation contract exists
  try {
    const code = await client.getBytecode({ address: validationAddress });
    if (!code || code === "0x") {
      console.log("❌ Validation contract does not exist at this address");
      return;
    } else {
      console.log("✅ Validation contract exists with bytecode length:", code.length);
    }
  } catch (error) {
    console.error("❌ Failed to check validation contract:", error);
    return;
  }

  // Check if registry contract exists
  try {
    const code = await client.getBytecode({ address: contractAddress });
    if (!code || code === "0x") {
      console.log("❌ Registry contract does not exist at this address");
      return;
    } else {
      console.log("✅ Registry contract exists with bytecode length:", code.length);
    }
  } catch (error) {
    console.error("❌ Failed to check registry contract:", error);
    return;
  }

  console.log("✅ Both contracts exist");
}

debugValidation().catch(console.error);