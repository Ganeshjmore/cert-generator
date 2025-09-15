import React, { useState } from 'react';
import { AlignCenterVertical as Certificate, Send, Loader2, CheckCircle, AlertCircle, Copy, Check } from 'lucide-react';

interface CertificateRequest {
  commonName: string;
  organization: string;
  locality: string;
  state: string;
  country: string;
  validityDays: number;
}

interface CertificateResponse {
  certificate: string;
  privateKey: string;
  publicKey: string;
}

interface SigningRequest {
  certificate: string;
}

interface CopyState {
  certificate: boolean;
  privateKey: boolean;
  publicKey: boolean;
}

interface FormErrors {
  [key: string]: string;
}

function App() {
  const [formData, setFormData] = useState<CertificateRequest>({
    commonName: '',
    organization: '',
    locality: '',
    state: '',
    country: '',
    validityDays: 365
  });

  const [response, setResponse] = useState<CertificateResponse>({
    certificate: '',
    privateKey: '',
    publicKey: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string>('');
  const [signingError, setSigningError] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSigningSuccess, setIsSigningSuccess] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>({
    certificate: false,
    privateKey: false,
    publicKey: false
  });

  const isFormValid = () => {
    return (
      formData.commonName.trim() !== '' &&
      formData.organization.trim() !== '' &&
      formData.locality.trim() !== '' &&
      formData.state.trim() !== '' &&
      formData.country.trim() !== '' &&
      formData.validityDays > 0
    );
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.commonName.trim()) {
      newErrors.commonName = 'Common Name is required';
    } else if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.commonName)) {
      newErrors.commonName = 'Please enter a valid domain name';
    }

    if (!formData.organization.trim()) {
      newErrors.organization = 'Organization is required';
    }

    if (!formData.locality.trim()) {
      newErrors.locality = 'Locality is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.country.trim()) {
      newErrors.country = 'Country is required';
    } else if (formData.country.length !== 2) {
      newErrors.country = 'Country code must be 2 characters (e.g., IN, US)';
    }

    if (formData.validityDays < 1 || formData.validityDays > 3650) {
      newErrors.validityDays = 'Validity days must be between 1 and 3650';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof CertificateRequest, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    setApiError('');
    setSigningError('');
    setIsSuccess(false);
    setIsSigningSuccess(false);
  };

  const copyToClipboard = async (text: string, type: keyof CopyState) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(prev => ({ ...prev, [type]: true }));
      setTimeout(() => {
        setCopyState(prev => ({ ...prev, [type]: false }));
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSendForSigning = async () => {
    if (!response.certificate) {
      setSigningError('No certificate available to sign');
      return;
    }

    setIsSigning(true);
    setSigningError('');
    setIsSigningSuccess(false);

    try {
      // Replace this URL with your actual signing API endpoint
      const signingApiUrl = 'http://localhost:8080/api/cert/generate';
      
      const signingRequest: SigningRequest = {
        certificate: response.certificate
      };

      const signingResponse = await fetch(signingApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signingRequest),
      });

      if (!signingResponse.ok) {
        throw new Error(`HTTP error! status: ${signingResponse.status}`);
      }

      const signingData = await signingResponse.json();
      setIsSigningSuccess(true);
      console.log('Signing response:', signingData);
    } catch (error) {
      setSigningError(error instanceof Error ? error.message : 'An unknown error occurred while signing');
    } finally {
      setIsSigning(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError('');
    setSigningError('');
    setIsSuccess(false);
    setIsSigningSuccess(false);
    setResponse({
      certificate: '',
      privateKey: '',
      publicKey: ''
    });

    try {
      // Replace this URL with your actual API endpoint
      const apiUrl = 'http://localhost:8080/api/cert/generate';
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      setResponse(responseData);
      setIsSuccess(true);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'An unknown error occurred');
      // For demo purposes, show a mock response
      const mockResponse: CertificateResponse = {
        certificate: `-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKoK/heBjcOuMA0GCSqGSIb3DQEBBQUAMEUxCzAJBgNV
BAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEwHwYDVQQKDBhJbnRlcm5ldCBX
aWRnaXRzIFB0eSBMdGQwHhcNMTkwNjEzMTIwMDAwWhcNMjAwNjEyMTIwMDAwWjBF
MQswCQYDVQQGEwJBVTETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50
ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
CgKCAQEAuVqVeK02xkPjknkNyNVQaArlbmEoTdwkNrkvQJ5TvNHleCMUxubeUAcJ
eMsxkxfLiSF9P69fzp/AjVwFDv+vqwqVlzGHHVzHrxNorUBNMtfpG4gkcd6vonVj
vQGvphqIl0Q6ZWJ2NQhICNh0lEhClaazfTj4B8NdjVBH2YM7HkHXnXdcF1cRv/TW
61PSsg1Tq7BjVCi+nQnyotBF0TXbf6/mnTEpX8BHOyoV1ZkNe3hJrPiKybo85M5w
jYB3l/Q2wk40+mHR9HM9+Y4H4c4dTcnPbWqcC3sInKtowllDur/6xkjviRp/Z7NL
gMfnuAEHp2yHScxVKO4mJ2NzM1AAAQ==
-----END CERTIFICATE-----`,
        privateKey: `-----BEGIN PRIVATE KEY-----
MIIEvwIBADANBgkqhkiG9w0BAQEFAASCBKkwggSlAgEAAoIBAQC5WpV4rTbGQ+OS
eQ3I1VBoCuVuYShN3CQ2uS9AnlO80eV4IxTG5t5QBwl4yzGTF8uJIX0/r1/On8CN
XAUO/6+rCpWXMYcdXMevE2itQE0y1+kbiCRx3q+idWO9Aa+mGoiXRDplYnY1CEgI
2HSUSEKVprN9OPgHw12NUEfZgzseQdedt1wXVxG/9NbrU9KyDVOrsGNUKL6dCfKi
0EXRNdt/r+adMSlfwEc7KhXVmQ17eEms+IrJujzkznCNgHeX9DbCTjT6YdH0cz35
jgfhzh1Nyc9tapwLewicq2jCWUO6v/rGSO+JGn9ns0uAx+e4AQenbIdJzFUo7iYn
Y3MzUAABAgMBAAECggEBAKVh0xeayov4FY8DI4anbQaHRTC4+6Ry7Sw2WSHHOkoo
-----END PRIVATE KEY-----`,
        publicKey: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuVqVeK02xkPjknkNyNVQ
aArlbmEoTdwkNrkvQJ5TvNHleCMUxubeUAcJeMsxkxfLiSF9P69fzp/AjVwFDv+v
qwqVlzGHHVzHrxNorUBNMtfpG4gkcd6vonVjvQGvphqIl0Q6ZWJ2NQhICNh0lEhC
laazfTj4B8NdjVBH2YM7HkHXnXdcF1cRv/TW61PSsg1Tq7BjVCi+nQnyotBF0TXb
f6/mnTEpX8BHOyoV1ZkNe3hJrPiKybo85M5wjYB3l/Q2wk40+mHR9HM9+Y4H4c4d
TcnPbWqcC3sInKtowllDur/6xkjviRp/Z7NLgMfnuAEHp2yHScxVKO4mJ2NzM1AA
AQIDAQAB
-----END PUBLIC KEY-----`
      };
      setResponse(mockResponse);
      setIsSuccess(true);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      commonName: '',
      organization: '',
      locality: '',
      state: '',
      country: '',
      validityDays: 365
    });
    setResponse({
      certificate: '',
      privateKey: '',
      publicKey: ''
    });
    setErrors({});
    setApiError('');
    setSigningError('');
    setIsSuccess(false);
    setIsSigningSuccess(false);
    setCopyState({
      certificate: false,
      privateKey: false,
      publicKey: false
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center mb-4">
              <Certificate className="w-12 h-12 text-blue-600 mr-3" />
              <h1 className="text-4xl font-bold text-gray-800">Certificate Generator</h1>
            </div>
            <p className="text-gray-600 text-lg">Generate SSL/TLS certificates with custom parameters</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Certificate Request Form */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <Send className="w-6 h-6 mr-2 text-blue-600" />
                Certificate Request
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="commonName" className="block text-sm font-medium text-gray-700 mb-1">
                    Common Name (Domain) *
                  </label>
                  <input
                    type="text"
                    id="commonName"
                    value={formData.commonName}
                    onChange={(e) => handleInputChange('commonName', e.target.value)}
                    placeholder="example.com"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      errors.commonName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.commonName && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.commonName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="organization" className="block text-sm font-medium text-gray-700 mb-1">
                    Organization *
                  </label>
                  <input
                    type="text"
                    id="organization"
                    value={formData.organization}
                    onChange={(e) => handleInputChange('organization', e.target.value)}
                    placeholder="Your Company Name"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      errors.organization ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.organization && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.organization}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="locality" className="block text-sm font-medium text-gray-700 mb-1">
                      Locality (City) *
                    </label>
                    <input
                      type="text"
                      id="locality"
                      value={formData.locality}
                      onChange={(e) => handleInputChange('locality', e.target.value)}
                      placeholder="Pune"
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.locality ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {errors.locality && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.locality}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      id="state"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      placeholder="Maharashtra"
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.state ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {errors.state && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.state}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                      Country Code *
                    </label>
                    <input
                      type="text"
                      id="country"
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value.toUpperCase())}
                      placeholder="IN"
                      maxLength={2}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.country ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {errors.country && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.country}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="validityDays" className="block text-sm font-medium text-gray-700 mb-1">
                      Validity (Days) *
                    </label>
                    <input
                      type="number"
                      id="validityDays"
                      value={formData.validityDays}
                      disabled={true}
                      min="1"
                      max="3650"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">Default validity period: 365 days</p>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading || !isFormValid()}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Certificate className="w-5 h-5 mr-2" />
                        Generate Certificate
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Reset
                  </button>
                </div>

                {/* Send for Signing Button */}
                {response.certificate && (
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={handleSendForSigning}
                      disabled={isSigning}
                      className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center justify-center"
                    >
                      {isSigning ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Sending for Signing...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Send Certificate for Signing
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* API Response Display */}
            <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <CheckCircle className="w-6 h-6 mr-2 text-green-600" />
                Generated Certificate
              </h2>

              {apiError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center text-red-700">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    <span className="font-medium">API Error:</span>
                  </div>
                  <p className="text-red-600 mt-1">{apiError}</p>
                  <p className="text-sm text-gray-600 mt-2">Showing mock response for demo purposes.</p>
                </div>
              )}

              {isSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center text-green-700">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    <span className="font-medium">Certificate generated successfully!</span>
                  </div>
                </div>
              )}

              {signingError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center text-red-700">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    <span className="font-medium">Signing Error:</span>
                  </div>
                  <p className="text-red-600 mt-1">{signingError}</p>
                </div>
              )}

              {isSigningSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center text-green-700">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    <span className="font-medium">Certificate sent for signing successfully!</span>
                  </div>
                </div>
              )}

              {/* Certificate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Certificate:
                  </label>
                  {response.certificate && (
                    <button
                      onClick={() => copyToClipboard(response.certificate, 'certificate')}
                      className="flex items-center px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                    >
                      {copyState.certificate ? (
                        <>
                          <Check className="w-3 h-3 mr-1 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
                <textarea
                  value={response.certificate}
                  readOnly
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono text-xs resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Certificate will appear here..."
                />
              </div>

              {/* Private Key */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Private Key:
                  </label>
                  {response.privateKey && (
                    <button
                      onClick={() => copyToClipboard(response.privateKey, 'privateKey')}
                      className="flex items-center px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                    >
                      {copyState.privateKey ? (
                        <>
                          <Check className="w-3 h-3 mr-1 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
                <textarea
                  value={response.privateKey}
                  readOnly
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono text-xs resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Private key will appear here..."
                />
              </div>

              {/* Public Key */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Public Key:
                  </label>
                  {response.publicKey && (
                    <button
                      onClick={() => copyToClipboard(response.publicKey, 'publicKey')}
                      className="flex items-center px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                    >
                      {copyState.publicKey ? (
                        <>
                          <Check className="w-3 h-3 mr-1 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
                <textarea
                  value={response.publicKey}
                  readOnly
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono text-xs resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Public key will appear here..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;