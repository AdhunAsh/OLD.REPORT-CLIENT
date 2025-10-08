import React from "react";
import ReactDOM from "react-dom/client";
import './index.css';
import App from './App.jsx';
import { ClerkProvider, ClerkLoaded } from "@clerk/clerk-react";
import { BrowserRouter, useNavigate } from "react-router-dom";
import ShopContextProvider from "./context/ShopContext.jsx";
import { LoadingProvider } from "./context/LoadingContext.jsx";


const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
if (!clerkPubKey) {
  throw new Error("Missing Clerk publishable key");
}


const ClerkWithRouter = () => {
  const navigate = useNavigate();
  
  return (
    <ClerkProvider 
      publishableKey={clerkPubKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      <ClerkLoaded>
        <ShopContextProvider>
          <LoadingProvider>
            <App />
          </LoadingProvider>
        </ShopContextProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <ClerkWithRouter />
  </BrowserRouter>
);