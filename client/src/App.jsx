// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";

// export default function Homepage() {
//   const navigate = useNavigate();

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen gap-6">
//       <h1 className="text-2xl font-bold">Welcome to Gramibot</h1>

//       <SignedOut>
//         <button
//           onClick={() => navigate("/sign-in")}
//           className="px-4 py-2 rounded-lg bg-blue-600 text-white"
//         >
//           Login
//         </button>
//       </SignedOut>

//       <SignedIn>
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => navigate("/ai-chatbot-interface")}
//             className="px-4 py-2 rounded-lg bg-emerald-600 text-white"
//           >
//             Go to Chatbot
//           </button>
//           <UserButton afterSignOutUrl="/" />
//         </div>
//       </SignedIn>
//     </div>
//   );
// }


import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import AppRoutes from './Routes';
import './App.css';

// Get Clerk publishable key from environment variables
const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  console.error('Missing Clerk Publishable Key');
}

function App() {
  return (
    <ClerkProvider publishableKey={clerkPubKey}>
      <BrowserRouter>
        <div className="App">
          <AppRoutes />
        </div>
      </BrowserRouter>
    </ClerkProvider>
  );
}

export default App;