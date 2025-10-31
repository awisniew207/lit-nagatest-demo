import { privateKeyToAccount, Account } from "viem/accounts";
import { createAuthManagerInstance } from "./authSetup";

export function createBobAccount(privateKey: `0x${string}`): Account {
  const bobAccount = privateKeyToAccount(privateKey);
  console.log("🧔🏻‍♂️ Bob's Account:", bobAccount.address);
  return bobAccount;
}

export async function prepareAuthManager(bobAccount: Account) {
  console.log("\n🔑 Bob prepares Auth Manager for authentication...");
  console.log("   Account: " + bobAccount.address);
  
  const authManager = createAuthManagerInstance();
  
  console.log("\n📋 Auth Manager Configuration:");
  console.log("   - Domain: localhost");
  console.log("   - Statement: Decrypt test data");
  console.log("   - Resources: access-control-condition-decryption, lit-action-execution");
  console.log("   - Storage: Node.js local file storage (./lit-auth-storage)");
  
  console.log("\n⚠️  Ready for Auth Manager integration");
  console.log("   When package versions align, use:");
  console.log("   const authContext = await authManager.createEoaAuthContext({...})");
  
  return {
    authManager,
    account: bobAccount,
    ready: true
  };
}

export function demonstrateAuthManagerDecrypt(authManagerSetup: any) {
  console.log("\n🔓 Demonstrating Auth Manager decrypt pattern...");
  console.log("   Account: " + authManagerSetup.account.address);
  console.log("   Auth Manager Ready: " + authManagerSetup.ready);
  
  console.log("\n📋 Production decrypt pattern with Auth Manager:");
  console.log("   // 1. Create auth context");
  console.log("   const authContext = await authManager.createEoaAuthContext({");
  console.log("     config: { account: bobAccount },");
  console.log("     authConfig: { domain, statement, resources },");
  console.log("     litClient");
  console.log("   });");
  console.log("");
  console.log("   // 2. Decrypt with auth context");
  console.log("   const decrypted = await litClient.decrypt({");
  console.log("     ciphertext: encryptedData.ciphertext,");
  console.log("     dataToEncryptHash: encryptedData.dataToEncryptHash,");
  console.log("     unifiedAccessControlConditions: accs,");
  console.log("     authContext: authContext,");
  console.log("     chain: 'ethereum'");
  console.log("   });");
  
  console.log("\n⚠️  Version Requirements:");
  console.log("   Auth Manager (v8.x) + LitNodeClient (v8.x) for full functionality");
  
  return {
    decryptedData: "Auth Manager integration pattern demonstrated",
    authManagerReady: true,
    note: "Use production pattern when versions align"
  };
}