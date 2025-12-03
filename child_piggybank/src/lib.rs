 #![no_std]

 use soroban_sdk::{contract, contractimpl, symbol_short, Address, Env, Symbol};

 // Storage keys
 const KEY_TOKEN: Symbol = symbol_short!("token");
 const KEY_BENEFICIARY: Symbol = symbol_short!("benef");
 const KEY_PARENT: Symbol = symbol_short!("parent");
 const KEY_UNLOCK_TS: Symbol = symbol_short!("unlock");

 #[contract]
 pub struct ChildPiggybank;

 fn read_u64(env: &Env, key: &Symbol) -> u64 {
     env.storage().persistent().get(key).unwrap()
 }

 fn read_address(env: &Env, key: &Symbol) -> Address {
     env.storage().persistent().get(key).unwrap()
 }

 fn write_u64(env: &Env, key: &Symbol, val: u64) {
     env.storage().persistent().set(key, &val);
 }

 fn write_address(env: &Env, key: &Symbol, val: &Address) {
     env.storage().persistent().set(key, val);
 }

 #[contractimpl]
 impl ChildPiggybank {
     // Initialize the piggy bank
     // - token: the token contract `Address`
     // - beneficiary: child who can withdraw after unlock
     // - parent: the creator who can extend the lock
     // - unlock_timestamp: unix timestamp after which funds are withdrawable
     pub fn initialize(
         env: Env,
         token: Address,
         beneficiary: Address,
         parent: Address,
         unlock_timestamp: u64,
     ) {
         // Ensure one-time init
         if env
             .storage()
             .persistent()
             .has(&KEY_TOKEN)
         {
             panic!("already initialized");
         }

         // Basic sanity
         if unlock_timestamp == 0 {
             panic!("unlock must be > 0");
         }

         write_address(&env, &KEY_TOKEN, &token);
         write_address(&env, &KEY_BENEFICIARY, &beneficiary);
         write_address(&env, &KEY_PARENT, &parent);
         write_u64(&env, &KEY_UNLOCK_TS, unlock_timestamp);
     }

     // Deposit `amount` tokens from `from` into this contract.
     // Requires auth of `from` against the token contract's transfer.
     pub fn deposit(env: Env, from: Address, amount: i128) {
         if amount <= 0 {
             panic!("amount must be positive");
         }

         let token: Address = read_address(&env, &KEY_TOKEN);
         let this = env.current_contract_address();

         // Require the sender's auth on this call intent
         from.require_auth();

         let client = soroban_sdk::token::Client::new(&env, &token);
         client.transfer(&from, &this, &amount);
     }

     // Beneficiary withdraws entire balance to `to` after unlock time.
     pub fn withdraw(env: Env, to: Address) {
         let beneficiary: Address = read_address(&env, &KEY_BENEFICIARY);
         let unlock_ts: u64 = read_u64(&env, &KEY_UNLOCK_TS);

         // Only beneficiary can trigger withdrawal
         beneficiary.require_auth();

         let now = env.ledger().timestamp();
         if now < unlock_ts {
             panic!("not unlocked");
         }

         let token: Address = read_address(&env, &KEY_TOKEN);
         let this = env.current_contract_address();
         let client = soroban_sdk::token::Client::new(&env, &token);
         let bal = client.balance(&this);

         if bal <= 0 {
             return; // nothing to withdraw
         }

         client.transfer(&this, &to, &bal);
     }

     // Parent can extend (but never shorten) the lock.
     pub fn extend_lock(env: Env, new_unlock_timestamp: u64) {
         if new_unlock_timestamp == 0 {
             panic!("unlock must be > 0");
         }

         let parent: Address = read_address(&env, &KEY_PARENT);
         parent.require_auth();

         let current = read_u64(&env, &KEY_UNLOCK_TS);
         if new_unlock_timestamp <= current {
             panic!("must extend lock");
         }
         write_u64(&env, &KEY_UNLOCK_TS, new_unlock_timestamp);
     }

     // Views
     pub fn get_token(env: Env) -> Address {
         read_address(&env, &KEY_TOKEN)
     }

     pub fn get_beneficiary(env: Env) -> Address {
         read_address(&env, &KEY_BENEFICIARY)
     }

     pub fn get_parent(env: Env) -> Address {
         read_address(&env, &KEY_PARENT)
     }

     pub fn get_unlock_timestamp(env: Env) -> u64 {
         read_u64(&env, &KEY_UNLOCK_TS)
     }

     pub fn balance(env: Env) -> i128 {
         let token: Address = read_address(&env, &KEY_TOKEN);
         let this = env.current_contract_address();
         let client = soroban_sdk::token::Client::new(&env, &token);
         client.balance(&this)
     }
 }




