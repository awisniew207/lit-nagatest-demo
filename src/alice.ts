import { privateKeyToAccount, Account } from "viem/accounts";
import { createAccBuilder } from "@lit-protocol/access-control-conditions";
import { DataMetadata } from "./utils/types";
import { 
  KernelVersionToAddressesMap, 
  KERNEL_V3_3 
} from "@zerodev/sdk/constants";
import { baseSepolia } from "viem/chains";
import { getKernelClient } from "./utils/getKernelClient";
import { preProcess } from "./utils/preProcess";
import { generateRandomDataIdentifier } from "./utils/generateRandomDataIdentifier";
import { deployPermissionedData } from "./utils/deployPermissionedData";
import { mintOwnerNFT } from "./utils/mintOwnerNFT";
import { PermissionsRegistryAbi } from "./utils/contracts";
import { shareData } from "./utils/share";

export function createAliceAccount(privateKey: `0x${string}`): Account {
  const aliceAccount = privateKeyToAccount(privateKey);
  console.log("🙋‍♀️ Alice's Account:", aliceAccount.address);
  return aliceAccount;
}

export function buildAccessControlConditions(fileIdentifier: string, contractAddress: string, chain: any) {
  console.log("\n📝 Alice defines access rules...");

  // FOR KEYPO: Create Raw Condition
  const rawCondition = {
    contractAddress,
    functionName: "checkPermission",
    functionParams: [`${fileIdentifier}`, ":userAddress"],
    functionAbi: {
      type: "function",
      stateMutability: "view",
      outputs: [
        {
          type: "bool",
          name: "",
          internalType: "bool",
        },
      ],
      name: "checkPermission",
      inputs: [
        {
          type: "string",
          name: "fileIdentifier",
          internalType: "string",
        },
        {
          type: "address",
          name: "requestAddress",
          internalType: "address",
        },
      ],
    },
    chain: "baseSepolia" as const,
    conditionType: "evmContract" as const,
    returnValueTest: {
      key: "",
      comparator: "=" as const,
      value: "true",
    },
  };
  
  /*const builder = createAccBuilder();
  
  const accs = builder
    .requireWalletOwnership(bobAddress)
    .on("ethereum")
    .and()
    .requireEthBalance("0", "=")
    .on("yellowstone")
    .build();
  
  console.log("✅ Access control conditions created");
  console.log("   - Bob's wallet must own address:", bobAddress);
  console.log("   - On Ethereum network");
  console.log("   - AND must have exactly 0 tstLPX on Yellowstone");*/

  const conditions = createAccBuilder()
  .unifiedAccs(rawCondition)
  .build();
  
  return conditions;
}

export async function encryptData(
  litClient: any,
  dataIn: Uint8Array,
  metadataIn: DataMetadata,
  walletClient: any,
  validationContractAddress: string,
  registryContractAddress: string,
  recipientAddress: string,
  bundlerRpcUrl: string,
  accs: any,
  dataIdentifier: string, // Pass the data identifier instead of generating a new one
): Promise<any> {
  console.log("\n🔐 Alice encrypts data...");
  console.log("   Data to encrypt:", dataIn);

  //FOR KEYPO: Creating signed authorization for Alice
  const kernelVersion = KERNEL_V3_3;
  const kernelAddresses = KernelVersionToAddressesMap[kernelVersion];
  const accountImplementationAddress = kernelAddresses.accountImplementationAddress;
  const authorization = await (walletClient as any).signAuthorization?.({
  contractAddress: accountImplementationAddress as `0x${string}`
  });
  const kernelClient = await getKernelClient(walletClient, baseSepolia, bundlerRpcUrl, authorization);
  // Use the dataIdentifier passed as parameter instead of generating a new one
  
  
  const encryptedData = await litClient.encrypt({
    dataToEncrypt: dataIn,
    unifiedAccessControlConditions: accs,
    chain: "baseSepolia",
  });

  /*await deployPermissionedData(
    dataIdentifier,
    JSON.stringify(metadataIn),
    kernelClient,   
    walletClient.account.address,
    registryContractAddress,
    validationContractAddress,
    PermissionsRegistryAbi as any,
    true
  );

  await mintOwnerNFT(
    kernelClient,
    registryContractAddress,
    dataIdentifier,
    PermissionsRegistryAbi as any,
    true
  );

  await shareData(
    dataIdentifier,
    walletClient,
    [recipientAddress],
    {
      permissionsRegistryContractAddress: registryContractAddress,
      bundlerRpcUrl: bundlerRpcUrl
    },
    authorization,
    registryContractAddress,
    bundlerRpcUrl,
    true
  );*/
  
  console.log("✅ Data encrypted successfully");
  console.log("   Cipher text length:", encryptedData.ciphertext.length);
  
  return encryptedData;
}