import { createAuthManager, storagePlugins } from '@lit-protocol/auth';

export function createAuthManagerInstance() {
  console.log("📁 Initializing Auth Manager with local storage...");
  console.log("   App Name: lit-newsdk-demo");
  console.log("   Network: naga-test");
  console.log("   Storage Path: ./lit-auth-storage");

  const authManager = createAuthManager({
    storage: storagePlugins.localStorageNode({
      appName: "lit-newsdk-demo",
      networkName: "naga-test",
      storagePath: "./lit-auth-storage",
    }),
  });

  console.log("✅ Auth Manager instance created");
  return authManager;
}