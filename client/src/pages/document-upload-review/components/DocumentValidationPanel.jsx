import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const DocumentValidationPanel = ({ documents, onValidationComplete, className = '' }) => {
  const [validationResults, setValidationResults] = useState({});
  const [isValidating, setIsValidating] = useState(false);
  const [ocrResults, setOcrResults] = useState({});

  useEffect(() => {
    if (documents?.length > 0) {
      performValidation();
    }
  }, [documents]);

  const performValidation = async () => {
    setIsValidating(true);
    
    // Simulate validation process
    const results = {};
    const ocr = {};
    
    for (let i = 0; i < documents?.length; i++) {
      const doc = documents?.[i];
      
      // Mock validation logic
      await new Promise(resolve => setTimeout(resolve, 500));
      
      results[i] = {
        fileSize: doc?.size <= 10 * 1024 * 1024,
        fileType: ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx']?.includes(doc?.type?.toLowerCase()),
        imageQuality: !doc?.name?.includes('blur') && !doc?.name?.includes('dark'),
        textReadability: Math.random() > 0.3,
        completeness: Math.random() > 0.2,
        orientation: Math.random() > 0.1
      };
      
      // Mock OCR results for text documents
      if (['pdf', 'jpg', 'jpeg', 'png']?.includes(doc?.type?.toLowerCase())) {
        ocr[i] = {
          confidence: Math.floor(Math.random() * 30) + 70,
          extractedText: `Sample extracted text from ${doc?.name}. This would contain the actual OCR results in a real implementation.`,
          detectedFields: [
            { field: 'Name', value: 'Citizen', confidence: 95 },
            { field: 'ID Number', value: 'ABCD1234567', confidence: 88 },
            { field: 'Date', value: '15/08/2024', confidence: 92 }
          ]
        };
      }
    }
    
    setValidationResults(results);
    setOcrResults(ocr);
    setIsValidating(false);
    
    // Check if all validations passed
    const allValid = Object.values(results)?.every(result => 
      Object.values(result)?.every(check => check === true)
    );
    
    onValidationComplete(allValid, results);
  };

  const getValidationIcon = (passed) => {
    return passed ? 'CheckCircle' : 'XCircle';
  };

  const getValidationColor = (passed) => {
    return passed ? 'text-success' : 'text-error';
  };

  const getOverallStatus = () => {
    if (isValidating) return 'validating';
    if (Object.keys(validationResults)?.length === 0) return 'pending';
    
    const allResults = Object.values(validationResults);
    const allPassed = allResults?.every(result => 
      Object.values(result)?.every(check => check === true)
    );
    
    return allPassed ? 'success' : 'warning';
  };

  const validationChecks = [
    { key: 'fileSize', label: 'File size within limits', description: 'Maximum 10MB per file' },
    { key: 'fileType', label: 'Supported file format', description: 'PDF, JPG, PNG, DOC, DOCX' },
    { key: 'imageQuality', label: 'Image quality acceptable', description: 'Clear and well-lit document' },
    { key: 'textReadability', label: 'Text is readable', description: 'OCR can extract text clearly' },
    { key: 'completeness', label: 'Document is complete', description: 'All pages/sections included' },
    { key: 'orientation', label: 'Proper orientation', description: 'Document is right-side up' }
  ];

  const overallStatus = getOverallStatus();

  return (
    <div className={`bg-card border border-border rounded-xl p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            overallStatus === 'success' ? 'bg-success/10' :
            overallStatus === 'warning' ? 'bg-warning/10' :
            overallStatus === 'validating'? 'bg-primary/10' : 'bg-muted'
          }`}>
            {overallStatus === 'validating' ? (
              <Icon name="Loader2" size={20} className="text-primary animate-spin" />
            ) : overallStatus === 'success' ? (
              <Icon name="CheckCircle" size={20} className="text-success" />
            ) : overallStatus === 'warning' ? (
              <Icon name="AlertTriangle" size={20} className="text-warning" />
            ) : (
              <Icon name="Clock" size={20} className="text-muted-foreground" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Document Validation</h3>
            <p className="text-sm text-muted-foreground">
              {overallStatus === 'validating' ? 'Validating documents...' :
               overallStatus === 'success' ? 'All documents validated successfully' :
               overallStatus === 'warning' ? 'Some issues found with documents' :
               'Waiting for documents to validate'}
            </p>
          </div>
        </div>
        
        {documents?.length > 0 && !isValidating && (
          <Button
            variant="outline"
            size="sm"
            onClick={performValidation}
            iconName="RefreshCw"
            iconPosition="left"
          >
            Re-validate
          </Button>
        )}
      </div>
      {/* Validation Progress */}
      {isValidating && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Validation Progress</span>
            <span>Processing documents...</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      )}
      {/* Validation Results */}
      {documents?.length > 0 && Object.keys(validationResults)?.length > 0 && (
        <div className="space-y-6">
          {documents?.map((document, index) => (
            <div key={index} className="border border-border rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <Icon name="FileText" size={20} className="text-primary" />
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{document?.name}</h4>
                  <p className="text-sm text-muted-foreground">{document?.type?.toUpperCase()}</p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  validationResults?.[index] && Object.values(validationResults?.[index])?.every(check => check)
                    ? 'bg-success/10 text-success' :'bg-warning/10 text-warning'
                }`}>
                  {validationResults?.[index] && Object.values(validationResults?.[index])?.every(check => check)
                    ? 'Valid' :'Issues Found'
                  }
                </div>
              </div>

              {/* Validation Checks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {validationChecks?.map((check) => {
                  const result = validationResults?.[index]?.[check?.key];
                  return (
                    <div key={check?.key} className="flex items-start space-x-3">
                      <Icon 
                        name={getValidationIcon(result)} 
                        size={16} 
                        className={`mt-0.5 ${getValidationColor(result)}`} 
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{check?.label}</p>
                        <p className="text-xs text-muted-foreground">{check?.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* OCR Results */}
              {ocrResults?.[index] && (
                <div className="border-t border-border pt-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Icon name="Eye" size={16} className="text-primary" />
                    <span className="text-sm font-medium text-foreground">Text Recognition</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      ocrResults?.[index]?.confidence >= 80 
                        ? 'bg-success/10 text-success' :'bg-warning/10 text-warning'
                    }`}>
                      {ocrResults?.[index]?.confidence}% confidence
                    </span>
                  </div>
                  
                  {/* Detected Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                    {ocrResults?.[index]?.detectedFields?.map((field, fieldIndex) => (
                      <div key={fieldIndex} className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">{field?.field}</p>
                        <p className="text-sm font-medium text-foreground">{field?.value}</p>
                        <p className="text-xs text-muted-foreground">{field?.confidence}% match</p>
                      </div>
                    ))}
                  </div>
                  
                  {/* Extracted Text Preview */}
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-2">Extracted Text Preview:</p>
                    <p className="text-sm text-foreground line-clamp-3">
                      {ocrResults?.[index]?.extractedText}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {/* Enhancement Suggestions */}
      {overallStatus === 'warning' && (
        <div className="mt-6 bg-warning/10 border border-warning/20 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Lightbulb" size={20} className="text-warning flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-2">Improvement Suggestions</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Retake photos in better lighting conditions</li>
                <li>• Ensure documents are flat and properly aligned</li>
                <li>• Use higher resolution for better text recognition</li>
                <li>• Check that all pages are included and readable</li>
              </ul>
            </div>
          </div>
        </div>
      )}
      {/* Empty State */}
      {documents?.length === 0 && (
        <div className="text-center py-8">
          <Icon name="FileSearch" size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Upload documents to begin validation</p>
        </div>
      )}
    </div>
  );
};

export default DocumentValidationPanel;