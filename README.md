# Letter of Recommendation (LoR) DApp

A decentralized application for adding students, requesting recommendations,
and approving them, built with Solidity + Hardhat (backend) and React +
ethers.js + MetaMask (frontend).

## Project structure

```
lor-dapp/
├── contracts/LoRRecommendation.sol   # Smart contract
├── scripts/deploy.js                 # Sepolia deployment script
├── test/LoRRecommendation.test.js    # Hardhat/Chai tests
├── hardhat.config.js
├── .env.example
└── frontend/                         # React app
    └── src/App.js, contractConfig.js, App.css
```

## 1. Prerequisites

- Node.js v18+ and npm
- VS Code
- MetaMask browser extension (use a **test** wallet, not your main one)
- Free RPC endpoint from [Alchemy](https://alchemy.com) or [Infura](https://infura.io) (Sepolia network)
- Sepolia test ETH from a faucet, e.g. https://sepoliafaucet.com

## 2. Backend — smart contract

```bash
cd lor-dapp
npm install
npx hardhat compile
npm test
```

You should see all tests passing.

## 3. Deploy to Sepolia

1. Copy `.env.example` to `.env` and fill in:
   - `SEPOLIA_RPC_URL` — from Alchemy/Infura
   - `PRIVATE_KEY` — from MetaMask (Account details → Show private key)
   - `ETHERSCAN_API_KEY` — optional, only for verification
2. Deploy:
   ```bash
   npm run deploy:sepolia
   ```
3. Copy the printed contract address into
   `frontend/src/contractConfig.js` (`CONTRACT_ADDRESS`).
4. (Optional) Verify on Etherscan:
   ```bash
   npm run verify -- <DEPLOYED_ADDRESS>
   ```

## 4. Frontend — React app

```bash
cd frontend
npm install
npm start
```

Opens at `http://localhost:3000`. Click **Connect MetaMask**, make sure
MetaMask is on the **Sepolia** network, then:

- **Add Student** → registers a student, returns a student ID (1, 2, 3…)
- **Request Recommendation** → enter that student ID
- **Approve Recommendation** → only works if your connected wallet is an
  authorized approver (the deployer wallet is authorized by default)
- **View Student** → shows name, course, email, and status

## 5. Submission checklist (per assignment instructions)

- [ ] Push this whole project to a GitHub repo
- [ ] Add a `screenshots/` folder with:
  - Etherscan page of the deployed Sepolia contract
  - Working frontend showing add/request/approve/view
- [ ] This README describes how to test, deploy, and run — done
- [ ] Name your PR / main commit: `<YourName> - LoR DApp`

## Notes

- The deployer wallet is authorized as an approver automatically. To
  authorize another wallet (e.g. a "faculty" MetaMask account), call
  `authorizeApprover(address)` from the owner's wallet — you can do this
  via the Hardhat console or by adding a small admin form to the frontend.
- Bonus ideas from the assignment (IPFS storage, login-based views,
  Etherscan verification) are not included here — the core requirements
  are fully implemented and tested.
