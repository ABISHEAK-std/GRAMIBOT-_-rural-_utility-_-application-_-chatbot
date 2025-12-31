import React, { useState } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

// Function to set user role (for testing purposes)
const setUserRole = async (role) => {
  try {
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
    
    const result = await response.json();
    console.log('Role set successfully:', result);
    
    // Show success message
    alert(`Role successfully changed to ${role}!`);
    
    // Reload the page to reflect the new role
    window.location.reload();
    
    return result;
  } catch (error) {
    console.error('Error setting user role:', error);
    alert(`Failed to set role: ${error.message}`);
  }
};

const RoleBasedHeader = ({ userRole = 'public', userName = '', isCollapsed = false, onToggleSidebar }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useClerk();

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await signOut();
    setIsProfileOpen(false);
    navigate('/');
  };

  const renderLogo = () => (
    <div className="flex items-center space-x-3">
      <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
        <Icon name="Bot" size={24} color="white" />
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-semibold text-foreground">GRAMIBOT</span>
        <span className="text-xs text-muted-foreground">Government Services AI</span>
      </div>
    </div>
  );

  const renderPublicHeader = () => (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {renderLogo()}
          <div className="flex items-center space-x-4">
            
            
          </div>
        </div>
      </div>
    </header>
  );

  const renderCitizenHeader = () => (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            {renderLogo()}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => handleNavigation('/ai-chatbot-interface')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location?.pathname === '/ai-chatbot-interface' ?'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon name="MessageCircle" size={16} />
              <span>Chat Assistant</span>
            </button>
            <button
              onClick={() => handleNavigation('/document-upload-review')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location?.pathname === '/document-upload-review'
                  ? 'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon name="Upload" size={16} />
              <span>Documents</span>
            </button>
            <button
              onClick={() => handleNavigation('/citizen-request-tracking')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location?.pathname === '/citizen-request-tracking' ?'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon name="Clock" size={16} />
              <span>Track Requests</span>
            </button>
          </nav>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Icon name="User" size={16} color="white" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-foreground">
                {userName || 'Citizen'}
              </span>
              <span className="hidden sm:block text-xs text-muted-foreground">
                ({userRole || 'citizen'})
              </span>
              <Icon name="ChevronDown" size={16} className="text-muted-foreground" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg animate-smooth-fade-in">
                <div className="py-1">
                  <button
                    onClick={() => handleNavigation('/citizen-request-tracking')}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="FileText" size={16} />
                    <span>My Requests</span>
                  </button>
                  
                  {/* Role Setting for Testing */}
                  <div className="border-t border-border my-1"></div>
                  <div className="px-4 py-2 text-xs text-muted-foreground">
                    <span>Current Role: {userRole || 'citizen'}</span>
                  </div>
                  <button
                    onClick={() => setUserRole('approver')}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="Shield" size={16} />
                    <span>Set as Approver</span>
                  </button>
                  <button
                    onClick={() => setUserRole('citizen')}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="User" size={16} />
                    <span>Set as Citizen</span>
                  </button>
                  
                  <div className="border-t border-border my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="LogOut" size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Icon name={isMobileMenuOpen ? "X" : "Menu"} size={20} />
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card animate-smooth-fade-in">
            <nav className="py-4 space-y-2">
              <button
                onClick={() => handleNavigation('/ai-chatbot-interface')}
                className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg transition-colors ${
                  location?.pathname === '/ai-chatbot-interface' ?'bg-primary text-primary-foreground' :'text-foreground hover:bg-muted'
                }`}
              >
                <Icon name="MessageCircle" size={20} />
                <span>Chat Assistant</span>
              </button>
              <button
                onClick={() => handleNavigation('/document-upload-review')}
                className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg transition-colors ${
                  location?.pathname === '/document-upload-review'
                    ? 'bg-primary text-primary-foreground' :'text-foreground hover:bg-muted'
                }`}
              >
                <Icon name="Upload" size={20} />
                <span>Documents</span>
              </button>
              <button
                onClick={() => handleNavigation('/citizen-request-tracking')}
                className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg transition-colors ${
                  location?.pathname === '/citizen-request-tracking' ?'bg-primary text-primary-foreground' :'text-foreground hover:bg-muted'
                }`}
              >
                <Icon name="Clock" size={20} />
                <span>Track Requests</span>
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );

  const renderOfficialHeader = () => (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center space-x-4">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2 rounded-lg hover:bg-muted transition-colors lg:hidden"
            >
              <Icon name="Menu" size={20} />
            </button>
          )}
          {renderLogo()}
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-muted rounded-full">
            <Icon name="Shield" size={16} className="text-primary" />
            <span className="text-sm font-medium text-foreground">Official Portal</span>
          </div>

          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                <Icon name="UserCheck" size={16} color="white" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-foreground">
                {userName || 'Official'}
              </span>
              <Icon name="ChevronDown" size={16} className="text-muted-foreground" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg animate-smooth-fade-in">
                <div className="py-1">
                  <button
                    onClick={() => handleNavigation('/approver-dashboard')}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="LayoutDashboard" size={16} />
                    <span>Dashboard</span>
                  </button>
                  <div className="border-t border-border my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted"
                  >
                    <Icon name="LogOut" size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );

  if (userRole === 'citizen') {
    return renderCitizenHeader();
  } else if (userRole === 'official') {
    return renderOfficialHeader();
  } else {
    return renderPublicHeader();
  }
};

export default RoleBasedHeader;