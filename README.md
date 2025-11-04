# Lit Protocol Auth Manager Demo

This demo demonstrates Lit Protocol's Auth Manager setup and integration patterns. It shows how to properly configure the Auth Manager for persistent authentication and session management.

## Features

- **Auth Manager Setup**: Complete Auth Manager configuration with local storage
- **Session Persistence**: Authentication data stored locally for reuse
- **Storage Configuration**: Node.js file-based storage implementation
- **Integration Pattern**: Shows exact code patterns for production use
- **Version Awareness**: Clear guidance on package version requirements

## Architecture

### Auth Manager Integration

The demo showcases Lit Protocol's Auth Manager:
- **Persistent Storage**: Session keys and authentication signatures stored locally
- **Configuration Options**: Multiple storage backend choices
- **Integration Pattern**: Complete setup and usage examples
- **Production Ready**: Real implementation patterns shown

### Version Requirements

This demo uses:
- `@lit-protocol/auth` (v8.0.0-beta.15) - Auth Manager functionality
- `@lit-protocol/lit-node-client` (v7.4.0-beta.0) - Core client
- When v8.x versions align, full integration will work seamlessly

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment (optional):
```bash
cp .env.example .env
# Edit .env with your private keys (64-char hex without 0x prefix)
```

If you don't provide private keys, the demo will generate random ones.

3. **Setup Payment for naga-test** (Required):

The naga-test network requires payment using test tokens. Get test tokens from the [Chronicle Yellowstone Faucet](https://chronicle-yellowstone-faucet.getlit.dev/).

Optional: Enable auto-deposit in your `.env`:
```bash
AUTO_DEPOSIT_ENABLED=true
AUTO_DEPOSIT_AMOUNT_TSTLPX=0.1
```

## Run the Demo

```bash
npm start
```

Or for development with auto-reload:
```bash
npm dev
```

## How It Works

1. **Alice's Flow**:
   - Creates an account (from private key or generated)
   - Defines access control conditions (Bob must own specific wallet)
   - Encrypts data without authentication
   - Sets up Payment Manager for naga-test network

2. **Bob's Auth Manager Setup**:
   - Creates an account (from private key or generated)
   - Initializes Auth Manager with local storage configuration
   - Demonstrates production-ready authentication patterns
   - Shows exact code structure for real implementation

3. **Payment Manager Setup** (New for naga-test):
   - Checks account balance automatically
   - Provides instructions for getting test tokens
   - Optional auto-deposit functionality
   - Includes userMaxPrice in decrypt calls

4. **Auth Manager Configuration**:
   - App name: "lit-newsdk-demo"
   - Network: "naga-test"
   - Storage path: "./lit-auth-storage"
   - Storage type: Node.js local file storage

## Project Structure

```
src/
├── index.ts                  # Main demo script
├── alice.ts                 # Alice's encryption logic  
├── bob.ts                   # Auth Manager demonstration
├── authSetup.ts             # Auth Manager configuration
├── auth-manager-example.ts  # Production implementation example
├── paymentSetup.ts          # Payment Manager for naga-test
└── lit-auth-storage/        # Auth Manager persistent storage (created at runtime)
```

## Auth Manager Configuration

The Auth Manager is configured with:

```typescript
const authManager = createAuthManager({
  storage: storagePlugins.localStorageNode({
    appName: "lit-newsdk-demo",
    networkName: "naga-test", 
    storagePath: "./lit-auth-storage",
  }),
});
```

### Storage Options

- **localStorage**: Browser-based storage (survives page refresh)
- **localStorageNode**: File-based storage for Node.js applications
- **custom**: Implement your own storage (database, cloud, etc.)

## Dependencies

- `@lit-protocol/lit-node-client`: Core Lit Protocol client
- `@lit-protocol/access-control-conditions`: Access control builder
- `@lit-protocol/auth`: Auth Manager and storage plugins
- `@lit-protocol/auth-helpers`: Authentication utilities  
- `viem`: Ethereum library for account management
- `dotenv`: Environment variable management

## Auth Manager Benefits

1. **Persistence**: Authentication context survives application restarts
2. **Session Management**: Automatic session signature handling
3. **Storage Flexibility**: Multiple storage backend options
4. **Error Recovery**: Built-in fallback and retry mechanisms