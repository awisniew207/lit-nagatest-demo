/**
 * Complete Auth Manager Example
 * 
 * This file demonstrates the full Auth Manager integration pattern
 * for when package versions are aligned.
 */

import { Account } from 'viem/accounts';
import { createAuthManager, storagePlugins } from '@lit-protocol/auth';
import { createLitClient } from "@lit-protocol/lit-client";
import { nagaTest } from "@lit-protocol/networks";

// Singleton LitClient instance
let litClientInstance: any = null;

export async function getLitClient() {
  if (!litClientInstance) {
    litClientInstance = await createLitClient({
      network: nagaTest,
    });
  }
  return litClientInstance;
}

// This is the complete Auth Manager setup for production use
export function createProductionAuthManager() {
  const authManager = createAuthManager({
    storage: storagePlugins.localStorageNode({
      appName: "lit-newsdk-demo",
      networkName: "naga-test",
      storagePath: "./lit-auth-storage",
    }),
  });

  return authManager;
}

// Production-ready auth context creation
export async function createProductionEoaAuthContext(
  account: Account,
) {
  console.log("🔑 Creating production Auth Manager and authentication context...");

  const litClient = await getLitClient();

  const authManager = createProductionAuthManager();

  const authContext = await authManager.createEoaAuthContext({
    config: {
      account: account as any, // Temporary type fix for version compatibility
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

  console.log("✅ Production Auth Manager context created");
  return authContext;
}

// Production decrypt function
export async function productionDecrypt(
  litClient: any,
  encryptedData: any,
  accs: any,
  authContext: any
) {
  console.log("🔓 Decrypting with production Auth Manager context...");

  const decryptedResponse = await (litClient as any).decrypt({
    data: encryptedData, // Updated to use 'data' instead of separate fields
    unifiedAccessControlConditions: accs,
    authContext: authContext, // Full Auth Manager context
    chain: "ethereum",
    userMaxPrice: 1000000000000000000n, // Add payment limit for naga-test
  });

  console.log("✅ Production decryption successful!");
  
  // Convert Uint8Array to string
  const decoder = new TextDecoder();
  const decryptedString = decoder.decode(decryptedResponse.decryptedData);
  
  return {
    ...decryptedResponse,
    decryptedData: decryptedString
  };
}

// Example usage comments:
/*
// To use this in production:

import { createProductionAuthManager, createProductionEoaAuthContext, productionDecrypt } from './auth-manager-example';

// 1. Ensure package versions match:
//    "@lit-protocol/auth": "^8.0.0-beta.15"
//    "@lit-protocol/lit-node-client": "^8.0.0-beta.15" (when available)

// 2. Create Auth Manager
const authManager = createProductionAuthManager();

// 3. Create auth context
const authContext = await createProductionEoaAuthContext(bobAccount, litClient);

// 4. Decrypt with auth context
const decrypted = await productionDecrypt(litClient, encryptedData, accs, authContext);

// 5. Auth data persists in ./lit-auth-storage/ for reuse
*/