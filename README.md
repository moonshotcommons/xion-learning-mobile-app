# XION Learning Journey 📚

A mobile learning management application built with XION chain abstraction technology. Provides Web2-like user experience through Meta Account wallet-free authentication and gasless transactions, while maintaining Web3 decentralization and data permanency benefits.

## ✨ Key Features

### 🔑 Web2-like User Experience
- **Email Login**: No wallet downloads or private key management required
- **Gasless Transactions**: Zero transaction fees for users
- **Instant Access**: Register in seconds and start learning immediately

### 📖 Complete Learning Management
- **Course Management**: Add courses to personal learning paths
- **Progress Tracking**: Real-time sync of learning progress and completion status
- **Statistics Dashboard**: Track total courses, completed, in-progress, and pending
- **Cross-device Sync**: Data stored on blockchain, accessible from any device

### 🚀 Modern Mobile Technology
- **React Native**: Native performance with cross-platform experience
- **Real-time Updates**: Pull-to-refresh and live data synchronization
- **Elegant Interactions**: Loading states, error handling, and retry mechanisms
- **Theme Support**: Light and dark theme adaptation

## 🛠 Technology Stack

### Frontend
- **React Native** + **Expo** - Cross-platform mobile development
- **TypeScript** - Type-safe development experience
- **Expo Router** - File-based routing system

### Blockchain Integration
- **XION Abstraxion SDK** - Chain abstraction technology integration
- **DocuStore Contract** - Decentralized document storage smart contract
- **Meta Account** - Keyless account abstraction system
- **Treasury Mechanism** - Fee abstraction and gasless transactions

### Core Dependencies
```json
{
  "@burnt-labs/abstraxion-react-native": "^1.0.0-alpha.0",
  "@cosmjs/cosmwasm-stargate": "^0.33.1",
  "expo": "^53.0.11",
  "react-native": "0.79.3"
}
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator / Android Emulator

### Installation & Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Create .env file and set contract address
   EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS="xion1svpts9q2ml4ahgc4tuu95w8cqzv988s6mf5mupt5kt56gvdnklks9hzar4"
   EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS="xion1aza0jdzfc7g0u64k8qcvcxfppll0cjeer56k38vpshe3p26q5kzswpywp9"
   EXPO_PUBLIC_RPC_ENDPOINT="https://rpc.xion-testnet-2.burnt.com:443"
   EXPO_PUBLIC_REST_ENDPOINT="https://api.xion-testnet-2.burnt.com"
   ```

4. **Run on device**

To build and run the app, ensure your emulator, simulator, or physical device is running. Then, use one of the following commands based on your target platform to launch the App:

   ```bash
   npx expo run:ios
   ```
   
   or
   
   ```bash
   npx expo run:android
   ```

## 💡 Core Features Demo

### 1. Wallet-free Authentication
Users can log in with just an email address, no need to download wallet apps or manage private keys.

### 2. Course Management
- Select courses from predefined course library
- One-click addition to personal learning path
- Support for course categories and difficulty levels

### 3. Learning Progress Tracking
- Real-time progress synchronization
- Visual progress bars
- Completion status management

### 4. Permanent Data Storage
All learning data is stored on the XION blockchain, ensuring data permanency and cross-device accessibility.

## 🏗 Architecture Overview

The application follows a three-layer architecture:

- **Frontend Layer**: React Native + Expo for native mobile interface
- **Abstraction Layer**: XION Abstraxion SDK handles blockchain complexity
- **Blockchain Layer**: XION blockchain with Meta Account technology

This design achieves the perfect balance between Web2 user experience and Web3 security/decentralization.

## 📊 Smart Contract Integration

The app integrates with DocuStore smart contract for:
- **Document Storage**: Course data and progress tracking
- **User Management**: Account-based data organization
- **Collection Management**: Categorized data storage
- **Real-time Queries**: Live data synchronization

## 🔗 Related Links

- [XION Official Website](https://xion.burnt.com)
- [Abstraxion SDK Documentation](https://docs.burnt.com)
- [Expo Documentation](https://docs.expo.dev)
- [React Native Documentation](https://reactnative.dev)
