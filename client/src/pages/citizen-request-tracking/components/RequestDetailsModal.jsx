import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";

// Import only existing pages - checking actual file names
import Homepage from "./pages/Homepage";
import RequestDetailApprovalModal from "./pages/request-detail-approval-modal";
import DocumentUploadReview from "./pages/document-upload-review";
import ApproverDashboard from "./pages/approver-dashboard";
import AiChatbotInterface from "./pages/ai-chatbot-interface";
import CitizenRequestTracking from "./pages/citizen-request-tracking";
import RequestDetailsModal from "./pages/citizen-request-tracking/components/RequestDetailsModal";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
};

// Public Route Component (accessible without authentication)
const PublicRoute = ({ children }) => {
  return children;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/" 
          element={
            <PublicRoute>
              <Homepage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/homepage" 
          element={
            <PublicRoute>
              <Homepage />
            </PublicRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/request-detail-approval-modal" 
          element={
            <ProtectedRoute>
              <RequestDetailApprovalModal />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/document-upload-review" 
          element={
            <ProtectedRoute>
              <DocumentUploadReview />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/approver-dashboard" 
          element={
            <ProtectedRoute>
              <ApproverDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/ai-chatbot-interface" 
          element={
            <ProtectedRoute>
              <AiChatbotInterface />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/citizen-request-tracking" 
          element={
            <ProtectedRoute>
              <CitizenRequestTracking />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/request-details-modal" 
          element={
            <ProtectedRoute>
              <RequestDetailsModal />
            </ProtectedRoute>
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;