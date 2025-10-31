import { Account } from "viem/accounts";

export async function setupPaymentManager(litClient: any, account: Account) {
  console.log("\n💰 Setting up Payment Manager for naga-test...");
  console.log("   Account:", account.address);
  
  try {
    // Get PaymentManager instance
    const paymentManager = await litClient.getPaymentManager({
      account: account
    });
    
    console.log("✅ Payment Manager instance created");
    
    // Check current balance
    try {
      const balance = await paymentManager.getBalance({
        userAddress: account.address,
      });
      console.log("💳 Current balance:", balance, "wei");
      
      // Convert wei to ETH for display
      const balanceInEth = Number(balance) / 1e18;
      console.log("💳 Current balance:", balanceInEth.toFixed(6), "ETH");
      
      // Check for auto-deposit configuration
      const autoDepositEnabled = process.env.AUTO_DEPOSIT_ENABLED === "true";
      const autoDepositAmount = process.env.AUTO_DEPOSIT_AMOUNT_ETH || "0.01";
      
      if (Number(balance) === 0) {
        console.log("\n⚠️  Balance is 0. You need to deposit funds to use naga-test.");
        console.log("💡 Visit the Chronicle Yellowstone Faucet: https://chronicle-yellowstone-faucet.getlit.dev/");
        console.log("💡 Get test tokens for your account:", account.address);
        
        if (autoDepositEnabled) {
          console.log(`🚀 Auto-deposit enabled. Attempting to deposit ${autoDepositAmount} ETH...`);
          try {
            await depositFunds(paymentManager, autoDepositAmount);
          } catch (depositError) {
            console.error("❌ Auto-deposit failed:", depositError instanceof Error ? depositError.message : depositError);
            console.log("💡 Make sure your account has ETH and visit the faucet first");
          }
        } else {
          console.log("💡 To enable auto-deposit, set AUTO_DEPOSIT_ENABLED=true in .env");
          console.log("💡 Then manually deposit using: paymentManager.deposit({ amountInEth: '0.1' })");
        }
      }
    } catch (balanceError) {
      console.log("⚠️  Could not check balance (may be normal for first time):", balanceError instanceof Error ? balanceError.message : balanceError);
    }
    
    return paymentManager;
  } catch (error) {
    console.error("❌ Failed to create Payment Manager:", error);
    throw error;
  }
}

export async function depositFunds(paymentManager: any, amountInEth: string) {
  console.log(`\n💰 Depositing ${amountInEth} ETH...`);
  
  try {
    const result = await paymentManager.deposit({
      amountInEth: amountInEth,
    });
    
    console.log(`✅ Deposit successful: ${result.hash}`);
    console.log("📋 Transaction receipt:", result.receipt);
    
    return result;
  } catch (error) {
    console.error("❌ Deposit failed:", error);
    throw error;
  }
}

export async function checkBalance(paymentManager: any, userAddress: string) {
  try {
    const balance = await paymentManager.getBalance({
      userAddress: userAddress,
    });
    
    const balanceInEth = Number(balance) / 1e18;
    console.log("💳 Current balance:", balanceInEth.toFixed(6), "ETH");
    
    return balance;
  } catch (error) {
    console.error("❌ Failed to check balance:", error);
    throw error;
  }
}