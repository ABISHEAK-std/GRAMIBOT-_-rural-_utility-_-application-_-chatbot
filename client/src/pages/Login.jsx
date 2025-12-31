import React from "react";
import { SignIn } from "@clerk/clerk-react";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <SignIn 
        routing="path"
        path="/login"
        fallbackRedirectUrl="/ai-chatbot-interface"
      />
    </div>
  );
}
