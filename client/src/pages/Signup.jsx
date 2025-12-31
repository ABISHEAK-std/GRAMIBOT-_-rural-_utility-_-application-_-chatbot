import React from "react";
import { SignUp } from "@clerk/clerk-react";

export default function Signup() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <SignUp 
        routing="path"
        path="/signup"
        fallbackRedirectUrl="/ai-chatbot-interface"
      />
    </div>
  );
}
