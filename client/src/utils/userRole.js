import { useAuth } from '@clerk/clerk-react';

/**
 * Hook to get user role and handle role-based access
 */
export const useUserRole = () => {
  const { user } = useAuth();
  
  const getUserRole = () => {
    if (!user) return null;
    
    // Check for role in user metadata
    const role = user.publicMetadata?.role || user.privateMetadata?.role;
    return role;
  };
  
  const isApprover = () => {
    return getUserRole() === 'approver';
  };
  
  const isCitizen = () => {
    return getUserRole() === 'citizen' || !getUserRole();
  };
  
  const hasRole = (requiredRole) => {
    return getUserRole() === requiredRole;
  };
  
  return {
    userRole: getUserRole(),
    isApprover,
    isCitizen,
    hasRole,
    user
  };
};

/**
 * Utility function to set user role (for testing purposes)
 */
export const setUserRole = async (role) => {
  try {
    // This would typically be done through Clerk's dashboard or API
    // For now, we'll use a test endpoint
    const response = await fetch('http://localhost:5000/api/submissions/test/set-role', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        role,
        userId: 'test_user_' + Date.now() // Generate a test user ID
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error setting user role:', error);
    throw error;
  }
};
