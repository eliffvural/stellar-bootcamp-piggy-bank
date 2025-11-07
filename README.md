# 🐷 PiggyBank - Child Time-Locked Savings

A fully decentralized time-locked savings dApp built on **Stellar Soroban** blockchain. Parents can securely lock funds for their children until a specified date, promoting financial discipline and long-term savings habits.

## 🌟 Features

🔒 **Time-Locked Funds**: Funds are locked until the specified unlock date (e.g., child's 18th birthday)

⚡ **Lightning Fast**: Built on Stellar's high-performance blockchain

💰 **Secure Deposits**: Multiple deposits supported from parents and donors

🎮 **Easy to Use**: Simple, intuitive interface for managing savings

🌍 **Global Access**: Access from anywhere, 24/7

🛡️ **Secure**: Immutable smart contracts ensure funds cannot be withdrawn prematurely

👨‍👩‍👧 **Family-Friendly**: Designed to teach children about saving and financial responsibility

## 🏗️ Architecture

### Smart Contract (`child_piggybank/`)

Written in Rust using Soroban SDK, the contract provides:

- **Initialization**: Set up a piggy bank with token, beneficiary, parent, and unlock timestamp
- **Deposits**: Parents and donors can deposit tokens into the locked savings
- **Withdrawal**: Only the beneficiary can withdraw after the unlock date
- **Lock Extension**: Parents can extend (but never shorten) the lock period
- **Transparency**: View all contract details and balance at any time

**Key Functions:**

- `initialize()` - Initialize contract with token, beneficiary, parent, and unlock timestamp
- `deposit()` - Deposit tokens into the piggy bank
- `withdraw()` - Withdraw all funds (beneficiary only, after unlock)
- `extend_lock()` - Extend the unlock date (parent only, forward only)
- `get_token()` - Get the token contract address
- `get_beneficiary()` - Get the beneficiary address
- `get_parent()` - Get the parent address
- `get_unlock_timestamp()` - Get the unlock timestamp
- `balance()` - Get current balance in the piggy bank

## 🚀 Getting Started

### Prerequisites

- **Rust** (latest stable version)
  ```bash
  # Install Rust
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  rustup target add wasm32-unknown-unknown
  ```
- **Stellar CLI** (latest version)
  ```bash
  # Install Stellar CLI
  # Visit: https://developers.stellar.org/docs/soroban/tools/stellar-cli
  # Or use cargo:
  cargo install --locked stellar-cli
  ```
- **Node.js 18+** (for frontend development, if applicable)

### 📦 Building the Smart Contract

#### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Stellar-Bootcamp-Cocuk-Kumbarasi
```

#### Step 2: Navigate to Contract Directory

```bash
cd child_piggybank
```

#### Step 3: Install Dependencies

The contract dependencies are defined in `Cargo.toml`. They will be automatically downloaded when you build:

```bash
# Check Rust version
rustc --version

# Verify WASM target is installed
rustup target list --installed | grep wasm32-unknown-unknown
```

If WASM target is not installed:
```bash
rustup target add wasm32-unknown-unknown
```

#### Step 4: Run Tests

Before building, run the test suite to ensure everything works:

```bash
cargo test
```

Expected output should show all tests passing.

#### Step 5: Build the Contract

Build the optimized WASM file for deployment:

```bash
stellar contract build
```

**Alternative build command (using cargo directly):**
```bash
cargo build --target wasm32-unknown-unknown --release
```

#### Step 6: Verify Build Output

The compiled WASM file will be located at:
```
target/wasm32-unknown-unknown/release/child_piggybank.wasm
```

Or if using Stellar CLI:
```
target/wasm32v1-none/release/child_piggybank.wasm
```

Verify the file was created:
```bash
ls -lh target/wasm32-unknown-unknown/release/*.wasm
```

### 🚀 Deploying the Smart Contract

#### Step 1: Install Stellar CLI

If you haven't already installed Stellar CLI:

```bash
cargo install --locked stellar-cli
```

Verify installation:
```bash
stellar --version
```

#### Step 2: Create or Import Identity

**Option A: Create a new identity for Testnet**

```bash
# Generate a new keypair and fund it on testnet
stellar keys generate --global alice --network testnet --fund

# Get the public key (address)
stellar keys address alice

# Check the balance
stellar keys fund alice --network testnet
```

**Option B: Import existing keypair**

```bash
stellar keys import --global alice --network testnet
# Paste your secret key when prompted
```

#### Step 3: Deploy to Testnet

**Basic deployment:**

```bash
cd child_piggybank

# Build the contract first (if not already built)
stellar contract build

# Deploy to testnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/child_piggybank.wasm \
  --source alice \
  --network testnet \
  --alias piggybank
```

**Deployment with custom configuration:**

```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/child_piggybank.wasm \
  --source alice \
  --network testnet \
  --alias piggybank \
  --durability persistent
```

**Verify deployment:**

After deployment, you'll receive a contract ID. Save this for future interactions:

```bash
# Get contract ID
stellar contract invoke --id piggybank --network testnet -- get_unlock_timestamp

# Or check contract details
stellar contract show piggybank --network testnet
```

#### Step 4: Deploy to Mainnet

⚠️ **Warning**: Mainnet deployment requires real XLM and careful consideration.

**Prepare for mainnet:**

1. Ensure you have sufficient XLM for deployment fees
2. Double-check all contract parameters
3. Test thoroughly on testnet first

**Deploy to mainnet:**

```bash
# Create mainnet identity (if not exists)
stellar keys generate --global alice_mainnet --network mainnet

# Fund the account (requires real XLM)
# Send XLM to the address shown by: stellar keys address alice_mainnet

# Deploy to mainnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/child_piggybank.wasm \
  --source alice_mainnet \
  --network mainnet \
  --alias piggybank_mainnet
```

#### Step 5: Verify Contract Deployment

After deployment, verify the contract is live:

```bash
# Testnet verification
stellar contract invoke \
  --id piggybank \
  --source alice \
  --network testnet \
  -- get_token

# Mainnet verification
stellar contract invoke \
  --id piggybank_mainnet \
  --source alice_mainnet \
  --network mainnet \
  -- get_token
```

#### Deployment Troubleshooting

**Issue: "Account not found"**
```bash
# Fund your account
stellar keys fund alice --network testnet
```

**Issue: "Insufficient balance"**
- Check account balance: `stellar keys balance alice --network testnet`
- Fund the account if needed

**Issue: "WASM file not found"**
```bash
# Rebuild the contract
cd child_piggybank
stellar contract build
# Verify the path is correct
ls -lh target/wasm32-unknown-unknown/release/*.wasm
```

**Issue: "Contract already initialized"**
- Each contract instance can only be initialized once
- Deploy a new instance if you need to reinitialize

## 📖 How It Works

### 1. Initialize Piggy Bank

A parent creates a piggy bank by specifying:
- **Token**: The token contract address for deposits
- **Beneficiary**: The child's address (who can withdraw after unlock)
- **Parent**: The parent's address (who can extend the lock)
- **Unlock Timestamp**: Unix timestamp when funds become withdrawable

```bash
stellar contract invoke \
  --id piggybank \
  --source alice \
  --network testnet \
  -- \
  initialize \
  --token <TOKEN_CONTRACT_ADDRESS> \
  --beneficiary <CHILD_ADDRESS> \
  --parent <PARENT_ADDRESS> \
  --unlock_timestamp <UNIX_TS>
```

### 2. Make Deposits

Parents or donors can deposit tokens into the piggy bank. The funds are immediately locked until the unlock date.

```bash
stellar contract invoke \
  --id piggybank \
  --source alice \
  --network testnet \
  -- \
  deposit \
  --from <DEPOSITOR_ADDRESS> \
  --amount <AMOUNT>
```

### 3. Extend Lock (Optional)

If needed, parents can extend the lock period to a later date. The lock can only be extended forward, never shortened.

```bash
stellar contract invoke \
  --id piggybank \
  --source alice \
  --network testnet \
  -- \
  extend_lock \
  --new_unlock_timestamp <UNIX_TS>
```

### 4. Withdraw Funds

After the unlock timestamp has passed, the beneficiary can withdraw all funds to their address.

```bash
stellar contract invoke \
  --id piggybank \
  --source alice \
  --network testnet \
  -- \
  withdraw \
  --to <BENEFICIARY_ADDRESS>
```

### 5. View Information

Check contract details and balance at any time:

```bash
# Get unlock timestamp
stellar contract invoke --id piggybank --network testnet -- get_unlock_timestamp

# Get current balance
stellar contract invoke --id piggybank --network testnet -- balance

# Get beneficiary
stellar contract invoke --id piggybank --network testnet -- get_beneficiary

# Get parent
stellar contract invoke --id piggybank --network testnet -- get_parent
```

## 🧪 Testing

All smart contract functions are thoroughly tested:

```bash
cd child_piggybank
cargo test
```

Test coverage includes:
- Contract initialization
- Token deposits
- Withdrawal after unlock
- Withdrawal before unlock (should fail)
- Lock extension (forward only)
- Unauthorized access attempts
- Multiple deposits
- View functions

## 📦 Project Structure

```
Stellar-Bootcamp-Cocuk-Kumbarasi/
├── child_piggybank/
│   ├── src/
│   │   └── lib.rs          # Main contract logic
│   └── Cargo.toml
├── .gitignore
└── README.md
```

## 🔐 Security

- **Time-Locked**: Funds cannot be withdrawn before the unlock date
- **Beneficiary Only**: Only the beneficiary can withdraw after unlock
- **Parent Control**: Only the parent can extend the lock (forward only)
- **Authorization**: All operations require proper authentication
- **Immutable**: Smart contract ensures rules cannot be changed
- **Transparent**: All transactions are on-chain and verifiable
- **No Premature Access**: Even the parent cannot withdraw before unlock

## 📝 Build & Deploy Summary

For a quick reference, here's the essential build and deploy commands:

**Build:**
```bash
cd child_piggybank
cargo test
stellar contract build
```

**Deploy (Testnet):**
```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/child_piggybank.wasm \
  --source alice \
  --network testnet \
  --alias piggybank
```

**Deploy (Mainnet):**
```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/child_piggybank.wasm \
  --source alice_mainnet \
  --network mainnet \
  --alias piggybank_mainnet
```

> **Note**: Command parameter names/formats may vary by Stellar CLI version. Refer to [Soroban examples](https://github.com/stellar/soroban-examples) for the latest documentation. For detailed step-by-step instructions, see the [Getting Started](#-getting-started) section above.

## 💡 Vision

PiggyBank aims to create a big impact by turning small, regular savings into future opportunities. Time locks reward patience and long-term thinking, enabling meaningful starter capital at milestones like age 18. Transparent, auditable design builds trust, encourages community donations, and strengthens financial literacy. With an accessible interface, anyone can participate in saving; small steps today open doors to a brighter tomorrow.

## 👤 About the Developer

**Name**: Emel Taşocak

- Blockchain developer (Soroban/Stellar, EVM)
- Full-stack with Rust and TypeScript
- Volunteer in financial literacy projects
- Web3 education mentor
- Product and security focused
- Open-source contributor

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this for your own projects!

## 🙏 Acknowledgments

- [Stellar Development Foundation](https://www.stellar.org/) for Soroban
- [Soroban Examples](https://github.com/stellar/soroban-examples) for reference implementations
- Community contributors

---

Built with ❤️ using Stellar Soroban
