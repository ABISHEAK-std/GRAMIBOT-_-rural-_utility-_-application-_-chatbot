import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const ApprovalActions = ({ request, onApprove, onReject, onRequestInfo, onClose }) => {
  const [activeAction, setActiveAction] = useState(null);
  const [comment, setComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionCategory, setRejectionCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Predefined rejection categories for consistency
  const rejectionCategories = [
    { value: 'incomplete_documents', label: 'Incomplete or Missing Documents' },
    { value: 'invalid_information', label: 'Invalid or Incorrect Information' },
    { value: 'duplicate_request', label: 'Duplicate Request' },
    { value: 'out_of_jurisdiction', label: 'Outside Service Area/Jurisdiction' },
    { value: 'technical_unfeasible', label: 'Technically Unfeasible' },
    { value: 'policy_violation', label: 'Violates Service Policy' },
    { value: 'insufficient_funds', label: 'Insufficient Funds/Budget' },
    { value: 'other', label: 'Other (specify in details)' }
  ];

  const handleApprove = async () => {
    if (!comment?.trim()) {
      alert('Please provide approval comments');
      return;
    }

    setIsSubmitting(true);
    try {
      await onApprove?.(request?.id, comment);
      setActiveAction(null);
      setComment('');
      onClose?.();
    } catch (error) {
      console.error('Approval failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionCategory) {
      alert('Please select a rejection category');
      return;
    }
    
    if (!rejectionReason.trim()) {
      alert('Please provide a detailed reason for rejection');
      return;
    }

    setIsSubmitting(true);
    try {
      const rejectionData = {
        category: rejectionCategory,
        reason: rejectionReason.trim(),
        additionalComments: comment.trim()
      };
      
      await onReject(request.id, rejectionData);
      setActiveAction(null);
      setComment('');
      setRejectionReason('');
      setRejectionCategory('');
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!comment?.trim()) {
      alert('Please specify what additional information is needed');
      return;
    }

    setIsSubmitting(true);
    try {
      await onRequestInfo?.(request?.id, comment);
      setActiveAction(null);
      setComment('');
      onClose?.();
    } catch (error) {
      console.error('Request info failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetDialog = () => {
    setComment('');
    setActiveAction(null);
  };

  return (
    <>
      {/* Action Bar */}
      <div className="flex items-center justify-between p-6 border-t border-border bg-card">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Clock" size={16} />
          <span>Request submitted {new Date(request.submittedAt)?.toLocaleDateString('en-IN')}</span>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => setActiveAction('requestInfo')}
            iconName="MessageCircleQuestion"
            iconPosition="left"
            disabled={request?.status === 'approved' || request?.status === 'rejected'}
          >
            Request Info
          </Button>
          
          <Button
            variant="destructive"
            onClick={() => setActiveAction('reject')}
            iconName="X"
            iconPosition="left"
            disabled={request?.status === 'approved' || request?.status === 'rejected'}
          >
            Reject
          </Button>
          
          <Button
            variant="success"
            onClick={() => setActiveAction('approve')}
            iconName="Check"
            iconPosition="left"
            disabled={request?.status === 'approved' || request?.status === 'rejected'}
          >
            Approve
          </Button>
        </div>
      </div>

      {/* Approval Dialog */}
      {activeAction === 'approve' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Icon name="Check" size={20} className="text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Approve Request</h3>
                  <p className="text-sm text-muted-foreground">Request #{request?.id}</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to approve this request? This action will notify the citizen and move the request to the approved status.
                </p>

                <Input
                  label="Approval Comments"
                  type="textarea"
                  placeholder="Add any comments or instructions for the citizen..."
                  value={comment}
                  onChange={(e) => setComment(e?.target?.value)}
                  required
                  className="min-h-[100px]"
                />

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={resetDialog}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    onClick={handleApprove}
                    loading={isSubmitting}
                    iconName="Check"
                    iconPosition="left"
                  >
                    Approve Request
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Dialog */}
      {activeAction === 'reject' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Icon name="X" size={20} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Reject Request</h3>
                  <p className="text-sm text-muted-foreground">Request #{request?.id}</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Please provide a clear reason for rejecting this request. The citizen will be notified with your comments.
                </p>

                {/* Rejection Category */}
                <div>
                  <label className="block text-sm font-medium text-red-700 mb-2">
                    Rejection Category *
                  </label>
                  <select
                    value={rejectionCategory}
                    onChange={(e) => setRejectionCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    required
                  >
                    <option value="">Select rejection category...</option>
                    {rejectionCategories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Detailed Reason */}
                <div>
                  <label className="block text-sm font-medium text-red-700 mb-2">
                    Detailed Reason for Rejection *
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Please provide a clear, detailed explanation for why this request is being rejected. This will be visible to the citizen."
                    className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 h-24 resize-none"
                    required
                  />
                  <p className="text-xs text-red-600 mt-1">
                    This reason will be shared with the citizen to help them understand the decision.
                  </p>
                </div>

                {/* Additional Comments (Internal) */}
                <div>
                  <label className="block text-sm font-medium text-red-700 mb-2">
                    Internal Comments (Optional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add any internal notes or comments (not visible to citizen)..."
                    className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 h-20 resize-none"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleReject}
                  disabled={isSubmitting || !rejectionCategory || !rejectionReason.trim()}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Rejecting...</span>
                    </>
                  ) : (
                    <>
                      <span>✕</span>
                      <span>Confirm Rejection</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setActiveAction(null);
                    setComment('');
                    setRejectionReason('');
                    setRejectionCategory('');
                  }}
                  disabled={isSubmitting}
                  className="px-6 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Info Dialog */}
      {activeAction === 'requestInfo' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Icon name="MessageCircleQuestion" size={20} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Request Additional Information</h3>
                  <p className="text-sm text-muted-foreground">Request #{request?.id}</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  What additional information do you need from the citizen to process this request?
                </p>

                <Input
                  label="Information Needed"
                  type="textarea"
                  placeholder="Please specify what additional documents or information the citizen needs to provide..."
                  value={comment}
                  onChange={(e) => setComment(e?.target?.value)}
                  required
                  className="min-h-[120px]"
                />

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> The citizen will receive your message and can respond with the requested information. The request status will be updated to "Information Requested".
                  </p>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={resetDialog}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleRequestInfo}
                    loading={isSubmitting}
                    iconName="MessageCircleQuestion"
                    iconPosition="left"
                  >
                    Send Request
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ApprovalActions;