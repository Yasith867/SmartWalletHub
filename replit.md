# MonadVote DApp

A decentralized voting application built on Monad Testnet with hybrid smart wallet functionality.

## Overview

MonadVote enables users to create hybrid smart accounts and participate in decentralized governance on Monad Testnet. The application uses the MetaMask Delegation Toolkit for smart account creation and Pimlico for gasless transactions.

## Features

### MVP - Smart Wallet Creation (Completed)
- ✅ Hybrid smart account creation using MetaMask Delegation Toolkit
- ✅ Account signer generation with secure private key
- ✅ Smart account deployment via user operations with Pimlico bundler
- ✅ Beautiful UI with step-by-step indicators and progress tracking
- ✅ Network status display (Monad Testnet, Chain ID 10143)
- ✅ Deployment status tracking with real transaction hash and explorer links
- ✅ Secure private key management (memory-only, user-controlled export)
- ✅ Wallet import/export functionality
- ✅ Dark/Light mode support
- ✅ Responsive design with Tailwind CSS and ShadCN UI
- ✅ Backend API for optional wallet metadata tracking

### Future Features
- Proposal creation and management
- Voting with gasless transactions via Pimlico Paymaster
- Proposal list with vote counts
- Transaction history
- User profiles

## Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **ShadCN UI** - Component library (Radix UI primitives)
- **Wouter** - Lightweight routing
- **TanStack Query** - Data fetching and caching
- **Lucide React** - Icon library

### Blockchain
- **Viem** - TypeScript interface for Ethereum
- **@metamask/delegation-toolkit** - Hybrid smart account creation
- **Pimlico** - Bundler and Paymaster services
- **Monad Testnet** - EVM-compatible blockchain

### Backend
- **Express.js** - API server
- **In-memory storage** - For wallet state (will migrate to PostgreSQL)

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # ShadCN UI components
│   │   │   ├── address-display.tsx
│   │   │   ├── explorer-link.tsx
│   │   │   ├── header.tsx
│   │   │   ├── network-badge.tsx
│   │   │   ├── smart-wallet-card.tsx
│   │   │   ├── status-badge.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── contexts/
│   │   │   └── smart-account-context.tsx
│   │   ├── lib/
│   │   │   ├── theme-provider.tsx
│   │   │   ├── viem-config.ts
│   │   │   ├── queryClient.ts
│   │   │   └── utils.ts
│   │   ├── pages/
│   │   │   ├── home.tsx
│   │   │   └── not-found.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── index.html
├── server/
│   ├── routes.ts
│   └── storage.ts
├── shared/
│   └── schema.ts             # Shared types and schemas
├── design_guidelines.md      # UI/UX design specifications
├── tailwind.config.ts
└── .env.example

```

## Configuration

### Monad Testnet
- **Chain ID**: 10143
- **RPC URL**: https://testnet-rpc.monad.xyz/
- **Explorer**: https://testnet.monadexplorer.com/
- **Currency**: MON

### Environment Variables
Create a `.env` file based on `.env.example`:
```
VITE_PIMLICO_API_KEY=your_pimlico_api_key_here
```

Get your Pimlico API key from: https://dashboard.pimlico.io/

## Smart Account Architecture

### Hybrid Smart Account
The application creates a **hybrid smart account** which combines:
- **EOA Signer**: Regular wallet with private key for signing
- **Smart Contract Account**: Deployed contract wallet with advanced features
- **Bundler Integration**: Pimlico bundler for user operations
- **Paymaster Support**: Enables gasless transactions (future feature)

### Flow
1. User clicks "Create Smart Wallet"
2. Generate new private key and signer account
3. Create hybrid smart account using MetaMask Delegation Toolkit
4. Deploy smart account via first user operation
5. Smart account is ready for gasless transactions

## Design System

The application follows modern Web3 design principles:

### Colors
- **Primary**: Purple (#9d4edd) - Monad brand color
- **Success**: Green - Transaction success, deployed status
- **Warning**: Amber - Pending states, deploying
- **Info**: Blue - Blockchain information, addresses
- **Destructive**: Red - Errors, failed transactions

### Typography
- **Sans-serif**: Inter - Body text, UI elements
- **Monospace**: JetBrains Mono - Addresses, hashes, chain IDs

### Components
All components follow ShadCN UI patterns with:
- Consistent spacing (2, 4, 6, 8, 12, 16)
- Proper accessibility (ARIA labels, keyboard navigation)
- Responsive design (mobile-first)
- Dark/light mode support

## Development

### Running Locally
The project uses Replit's dev environment. The workflow "Start application" runs:
```bash
npm run dev
```

This starts both:
- Express server (backend)
- Vite dev server (frontend)

### Key Files
- `shared/schema.ts` - Data models and type definitions
- `client/src/contexts/smart-account-context.tsx` - Smart account state management
- `client/src/lib/viem-config.ts` - Monad Testnet configuration
- `design_guidelines.md` - Complete UI/UX specifications

## API Integration

### Pimlico Bundler
Used for sending user operations to deploy smart accounts:
```
https://api.pimlico.io/v2/{chainId}/rpc?apikey={PIMLICO_API_KEY}
```

### Monad RPC
Direct connection to Monad Testnet:
```
https://testnet-rpc.monad.xyz/
```

## User Experience

### Step-by-Step Account Creation
1. **Generate**: Create signer account with new private key
2. **Deploy**: Submit user operation to deploy smart account
3. **Ready**: Smart account deployed and ready for use

### Status Indicators
- **Not Created**: Initial state
- **Creating**: Generating signer account
- **Deploying**: Submitting deployment transaction
- **Deployed**: Successfully deployed
- **Error**: Failed with error message

### Transaction Feedback
- Real-time status updates
- Transaction hash links to Monad Explorer
- Copy functionality for addresses
- Clear error messages

## Security Considerations

⚠️ **Important Security Notes**:
- This is a **testnet application** - do not use with real funds
- Private keys are generated client-side and kept in memory only
- **Users must download their private key** - it is not persisted automatically
- Keys can be imported later to restore wallet access
- Backend only stores non-sensitive wallet metadata (addresses, deployment status)
- All transactions are on Monad Testnet only
- Always download your wallet information before closing the browser

### Private Key Management
The application follows security best practices:
1. **No automatic persistence**: Private keys are never saved to localStorage or cookies
2. **User-controlled export**: Download your wallet info (including private key) as a JSON file
3. **Import functionality**: Restore your wallet by importing the private key
4. **In-memory only**: Keys exist only during the active session

## Known Limitations

⚠️ **Current Limitations**:
- **Pimlico Bundler Support**: Monad Testnet may not yet be fully supported by Pimlico's bundler service. Wallet creation works perfectly, but deployment may fail with "Unauthorized" errors until Pimlico adds full support for this network.
- **Workaround**: Users can create and export their wallets now, and deploy them later when bundler support is available.
- **Alternative**: Manual deployment can be implemented by directly calling the factory contract once the network is ready.
- This is a testnet-only application - never use with real funds or mainnet assets.

## Future Roadmap

### Phase 2: Voting Contract Integration
- Deploy MonadVote smart contract
- Implement proposal creation
- Add voting functionality
- Enable gasless transactions with Pimlico Paymaster

### Phase 3: Enhanced Features
- Proposal list with filtering
- Vote history and analytics
- User profiles
- Delegation system
- Mobile app (React Native)

## Resources

- [MetaMask Delegation Toolkit](https://github.com/MetaMask/delegation-toolkit)
- [Viem Documentation](https://viem.sh/)
- [Pimlico Documentation](https://docs.pimlico.io/)
- [Monad Testnet Explorer](https://testnet.monadexplorer.com/)
- [ShadCN UI](https://ui.shadcn.com/)

## License

MIT

## Support

For issues or questions, please check:
- Monad Discord
- Pimlico Documentation
- MetaMask Delegation Toolkit GitHub
