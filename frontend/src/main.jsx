import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";

import "@rainbow-me/rainbowkit/styles.css";
import {
  getDefaultWallets,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import { configureChains, createConfig, WagmiConfig } from "wagmi";
import { sepolia } from "wagmi/chains";
import { alchemyProvider } from "wagmi/providers/alchemy";
import { publicProvider } from "wagmi/providers/public";

// Configure chains and providers with Alchemy
// Only Sepolia is enabled to ensure MetaMask connects to the correct network
const { chains, publicClient, webSocketPublicClient } = configureChains(
  [sepolia], // Removed localhost to prevent network mismatch
  [
    ...(import.meta.env.VITE_ALCHEMY_API_KEY ? [alchemyProvider({ apiKey: import.meta.env.VITE_ALCHEMY_API_KEY })] : []),
    publicProvider(), // Fallback
  ]
);

// Configure wallets
const { connectors } = getDefaultWallets({
  appName: "ContentChain",
  projectId: "YOUR_WALLET_CONNECT_PROJECT_ID", // Get from https://cloud.walletconnect.com
  chains,
});

// Create wagmi config
const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
  webSocketPublicClient,
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <WagmiConfig config={wagmiConfig}>
        <RainbowKitProvider
          chains={chains}
          theme={darkTheme({
            accentColor: "#7b3ff2",
            accentColorForeground: "white",
            borderRadius: "medium",
          })}
        >
          <App />
        </RainbowKitProvider>
      </WagmiConfig>
    </ErrorBoundary>
  </React.StrictMode>
);
