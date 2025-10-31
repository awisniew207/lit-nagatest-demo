import dotenv from "dotenv";
import { createWalletClient, http, publicActions } from "viem";
import { baseSepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

dotenv.config();

async function debugContract() {
  const contractAddress = process.env.CONTRACT_ADDRESS as `0x${string}`;
  const bobPrivateKey = `0x${process.env.BOB_PRIVATE_KEY}` as `0x${string}`;
  
  const bob = privateKeyToAccount(bobPrivateKey);
  const client = createWalletClient({
    account: bob,
    chain: baseSepolia,
    transport: http()
  }).extend(publicActions);

  console.log("🔍 Debugging contract state...");
  console.log("Contract Address:", contractAddress);
  console.log("Bob's Address:", bob.address);

  // The data identifier that was deployed to the contract (from deployment logs)
  const dataIdentifier = "dc322b286fcb39512b45c11aef2509f499cd0a6b97de56c399fb395daab31521";
  
  console.log("Data Identifier:", dataIdentifier);

  // First check if the data was deployed properly
  try {
    const fileContractAddress = await client.readContract({
      address: contractAddress,
      abi: [
        {
          type: "function",
          stateMutability: "view",
          outputs: [{ type: "address", name: "", internalType: "address" }],
          name: "fileIdentifierToFileContract",
          inputs: [{ type: "string", name: "", internalType: "string" }]
        }
      ],
      functionName: "fileIdentifierToFileContract",
      args: [dataIdentifier]
    });

    console.log("✅ File contract deployed at:", fileContractAddress);
    
    if (fileContractAddress === "0x0000000000000000000000000000000000000000") {
      console.log("❌ No file contract found for this data identifier. The deployment may have failed.");
      return;
    }
  } catch (error) {
    console.error("❌ Failed to check file contract deployment:", error);
    return;
  }

  // Test the checkPermission function directly
  try {
    const result = await client.readContract({
      address: contractAddress,
      abi: [
        {
          type: "function",
          stateMutability: "view",
          outputs: [{ type: "bool", name: "", internalType: "bool" }],
          name: "checkPermission",
          inputs: [
            { type: "string", name: "fileIdentifier", internalType: "string" },
            { type: "address", name: "requestAddress", internalType: "address" }
          ]
        }
      ],
      functionName: "checkPermission",
      args: [dataIdentifier, bob.address]
    });

    console.log("✅ checkPermission result:", result);
  } catch (error) {
    console.error("❌ checkPermission failed:", error);
  }

  // Also check if there are any other functions we should call to debug
  try {
    // Check if the data exists in the contract
    const hasDataResult = await client.readContract({
      address: contractAddress,
      abi: [
        {
          type: "function",
          stateMutability: "view", 
          outputs: [{ type: "bool", name: "", internalType: "bool" }],
          name: "hasPermissionedData",
          inputs: [{ type: "string", name: "fileIdentifier", internalType: "string" }]
        }
      ],
      functionName: "hasPermissionedData",
      args: [dataIdentifier]
    });
    
    console.log("✅ hasPermissionedData result:", hasDataResult);
  } catch (error) {
    console.log("ℹ️ hasPermissionedData function not available or failed");
  }

  // Check if Bob has been granted permission
  try {
    const isSharedResult = await client.readContract({
      address: contractAddress,
      abi: [
        {
          type: "function",
          stateMutability: "view",
          outputs: [{ type: "bool", name: "", internalType: "bool" }],
          name: "isSharedWith", 
          inputs: [
            { type: "string", name: "fileIdentifier", internalType: "string" },
            { type: "address", name: "user", internalType: "address" }
          ]
        }
      ],
      functionName: "isSharedWith",
      args: [dataIdentifier, bob.address]
    });

    console.log("✅ isSharedWith result:", isSharedResult);
  } catch (error) {
    console.log("ℹ️ isSharedWith function not available or failed");
  }
}

debugContract().catch(console.error);