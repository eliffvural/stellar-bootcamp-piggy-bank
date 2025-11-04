### Project name
- BOGA PiggyBank (Child Time-Locked Savings)

### Who are you
- name: Elif V.
- Blockchain developer (Soroban/Stellar, EVM)
- Full‑stack with Rust and TypeScript
- Volunteer in financial literacy projects
- Web3 education mentor
- Product and security focused
- Open‑source contributor

### Project details
- Parents lock selected tokens for their children until a set date (e.g., age 18). No withdrawals before unlock. After unlock, only the beneficiary (child) can withdraw. Parent may extend (never shorten) the lock. Multiple donations supported. Integrates with Soroban token standard.

### Vision
- Encourage early saving habits with a secure, transparent, simple time-locked piggy bank. Help families plan ahead, raise financial awareness, and empower children with responsible money behavior. Small savings compound into meaningful opportunities.

### ChatGPT prompt 1 (output)
BOGA PiggyBank is a time-locked digital savings dApp on XX Blockchain. Parents lock selected tokens for their children until a chosen date. Funds cannot move before unlock; once unlocked, only the beneficiary can withdraw. Parents can only extend the lock, not shorten it. It supports multiple donations and deposits. A clean interface shows deposits, lock timer, balance, and vesting status. Built for security, transparency, and financial education, it makes steady saving easy for families.

### ChatGPT prompt 2 (output)
BOGA PiggyBank aims to create outsized impact by turning small, regular savings into future opportunities. Time locks reward patience and long-term thinking, enabling meaningful starter capital at milestones like age 18. Transparent, auditable design builds trust, encourages community donations, and strengthens financial literacy. With an accessible UI, anyone can participate in saving; small steps today open doors to a brighter tomorrow.

### ChatGPT prompt 3 (output)
1) Smart contract core: initialize(token, beneficiary, parent, unlockTimestamp); state: tokenAddress, beneficiary, parent, unlockTs.  
2) Functions: deposit(from, amount), withdraw(to) (only after unlock, only beneficiary), extendLock(newTs) (only parent, only forward); views: getToken, getBeneficiary, getParent, getUnlockTimestamp, balance.  
3) Security: require_auth checks, forward-only lock extension, reject zero/negative amounts, withdraw full balance.  
4) Tests: success/failure cases (early withdraw, unauthorized access, extension rule).  
5) Front-end: wallet connect, deposit flow, balance/countdown display, extend lock, withdraw.  
6) Deployment: testnet/mainnet with alias and CLI scripts.

### ChatGPT prompt 4 (output)
As a kid, my coin jar turned spare change into dreams. I wanted to bring that feeling to Web3—securely. BOGA PiggyBank helps families save transparently for their children’s future. Each deposit is a promise to tomorrow. We blend technology, patience, and hope in one jar.

### ChatGPT prompt 5 (draft GitHub README)
```markdown
# BOGA PiggyBank (Time-Locked Child Savings)

A Soroban-based dApp where parents lock funds until a set date; only the beneficiary can withdraw after unlock.

## Requirements
- Rust toolchain
- Stellar CLI
- A testnet identity (e.g., `alice`)

## Install & Build
```bash
git clone <repo-url>
cd <repo-folder>/child_piggybank
stellar contract build
```

## Deploy (Testnet)
```bash
stellar keys generate --global alice --network testnet --fund
stellar contract deploy \
  --wasm target/wasm32v1-none/release/child_piggybank.wasm \
  --source alice \
  --network testnet \
  --alias bogapiggybank
```

## Usage (Examples)
- initialize, deposit, extend_lock, withdraw, and views:
```bash
stellar contract invoke --id bogapiggybank --network testnet -- get_unlock_timestamp
stellar contract invoke --id bogapiggybank --network testnet -- balance
```

## Reference
- Soroban examples: https://github.com/stellar/soroban-examples
```

### ImgCreator prompt
futuristic happy digital painting of a friendly bull mascot in a bright futuristic city, creating abundance and exploring new frontiers, dynamic pose, vibrant colors, hopeful mood, soft glows, clean lines, family-friendly, uplifting, wide-angle composition

### Visual
- mascot: bull  
- setting: city  
- physical keywords: creating abundance, new frontiers

Reference: [soroban-examples](https://github.com/stellar/soroban-examples)

