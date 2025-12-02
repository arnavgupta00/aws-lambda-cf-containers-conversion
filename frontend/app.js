/**
 * Audio Converter Dashboard - Main Application JavaScript
 * Handles API calls, UI updates, and user interactions
 */

// ===================================
// Configuration
// ===================================
const CONFIG = {
  lambdaEndpoint: 'https://*****.execute-api.us-east-1.amazonaws.com',
  cloudflareEndpoint: 'https://*****.workers.dev',
  sampleOggUrl: 'https://file-examples.com/storage/fee06c5969692f59692eed0/2017/11/file_example_OOG_1MG.ogg',
  sampleWavUrl: 'https://file-examples.com/storage/fee06c5969692f59692eed0/2017/11/file_example_WAV_1MG.wav',
  toastDuration: 5000,
};

// ===================================
// DOM Elements
// ===================================
const elements = {
  // Lambda elements
  lambdaStatusCard: document.getElementById('lambda-status-card'),
  lambdaStatus: document.getElementById('lambda-status'),
  checkLambdaHealth: document.getElementById('check-lambda-health'),
  lambdaForm: document.getElementById('lambda-form'),
  oggUrlInput: document.getElementById('ogg-url'),
  outputKeyInput: document.getElementById('output-key'),
  lambdaConvertBtn: document.getElementById('lambda-convert-btn'),
  lambdaResult: document.getElementById('lambda-result'),
  lambdaResultStatus: document.getElementById('lambda-result-status'),
  lambdaResultKey: document.getElementById('lambda-result-key'),
  lambdaResultUrl: document.getElementById('lambda-result-url'),
  lambdaError: document.getElementById('lambda-error'),
  lambdaErrorMessage: document.getElementById('lambda-error-message'),

  // Cloudflare elements
  cloudflareStatusCard: document.getElementById('cloudflare-status-card'),
  cloudflareStatus: document.getElementById('cloudflare-status'),
  checkCloudflareHealth: document.getElementById('check-cloudflare-health'),
  cloudflareForm: document.getElementById('cloudflare-form'),
  wavUrlInput: document.getElementById('wav-url'),
  cloudflareConvertBtn: document.getElementById('cloudflare-convert-btn'),
  cloudflareResult: document.getElementById('cloudflare-result'),
  cloudflareResultStatus: document.getElementById('cloudflare-result-status'),
  cloudflareResultKey: document.getElementById('cloudflare-result-key'),
  cloudflareResultUrl: document.getElementById('cloudflare-result-url'),
  cloudflareMetadata: document.getElementById('cloudflare-metadata'),
  cloudflareProcessingTime: document.getElementById('cloudflare-processing-time'),
  cloudflareError: document.getElementById('cloudflare-error'),
  cloudflareErrorMessage: document.getElementById('cloudflare-error-message'),

  // Quick test buttons
  quickTestLambda: document.getElementById('quick-test-lambda'),
  quickTestCloudflare: document.getElementById('quick-test-cloudflare'),

  // Loading and toast
  loadingOverlay: document.getElementById('loading-overlay'),
  loadingText: document.getElementById('loading-text'),
  toastContainer: document.getElementById('toast-container'),
};

// ===================================
// Utility Functions
// ===================================

/**
 * Show loading overlay with custom message
 * @param {string} message - Loading message to display
 */
function showLoading(message = 'Processing...') {
  elements.loadingText.textContent = message;
  elements.loadingOverlay.hidden = false;
}

/**
 * Hide loading overlay
 */
function hideLoading() {
  elements.loadingOverlay.hidden = true;
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {'success' | 'error' | 'warning' | 'info'} type - Toast type
 */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('data-testid', `toast-${type}`);
  
  elements.toastContainer.appendChild(toast);
  
  // Remove toast after duration
  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, CONFIG.toastDuration);
}

/**
 * Update status indicator
 * @param {HTMLElement} statusElement - Status container element
 * @param {'healthy' | 'unhealthy' | 'loading' | 'unknown'} status - Status value
 * @param {string} [customText] - Optional custom status text
 */
function updateStatusIndicator(statusElement, status, customText) {
  const dot = statusElement.querySelector('.status-dot');
  const text = statusElement.querySelector('.status-text');
  
  // Remove all status classes
  dot.classList.remove('unknown', 'healthy', 'unhealthy', 'loading', 'online', 'offline');
  
  // Add appropriate class
  switch (status) {
    case 'healthy':
    case 'online':
      dot.classList.add('healthy');
      text.textContent = customText || 'Healthy';
      break;
    case 'unhealthy':
    case 'offline':
      dot.classList.add('unhealthy');
      text.textContent = customText || 'Unhealthy';
      break;
    case 'loading':
      dot.classList.add('loading');
      text.textContent = customText || 'Checking...';
      break;
    default:
      dot.classList.add('unknown');
      text.textContent = customText || 'Unknown';
  }
}

/**
 * Make HTTP request with error handling
 * @param {string} url - Request URL
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<{ok: boolean, data?: any, error?: string}>}
 */
async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return {
        ok: false,
        error: data.message || data.error || `HTTP ${response.status}`,
        data,
      };
    }
    
    return { ok: true, data };
  } catch (error) {
    // Check if it's a CORS error
    if (error.message && error.message.includes('CORS')) {
      return {
        ok: false,
        error: 'CORS error: The server does not allow cross-origin requests. Please contact the administrator.',
        isCorsError: true,
      };
    }
    return {
      ok: false,
      error: error.message || 'Network error occurred',
    };
  }
}

// ===================================
// Lambda Service Functions
// ===================================

/**
 * Check Lambda service health
 * Note: Lambda doesn't have a dedicated health endpoint, 
 * so we test with an empty body to get the validation error
 * WARNING: This may fail due to CORS if the Lambda doesn't have proper CORS headers
 */
async function checkLambdaHealth() {
  updateStatusIndicator(elements.lambdaStatus, 'loading');
  elements.checkLambdaHealth.disabled = true;
  
  try {
    const result = await makeRequest(CONFIG.lambdaEndpoint, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    
    if (result.isCorsError) {
      updateStatusIndicator(elements.lambdaStatus, 'unhealthy', 'CORS Error');
      showToast('⚠️ Lambda service has CORS restrictions. Cannot check health from browser. Use server-side or add CORS headers to Lambda.', 'warning');
    } else if (result.data && result.data.message === 'oggBase64 or inputUrl is required') {
      // If we get the expected validation error, service is healthy
      updateStatusIndicator(elements.lambdaStatus, 'healthy', 'Online');
      showToast('Lambda service is healthy', 'success');
    } else if (result.ok) {
      updateStatusIndicator(elements.lambdaStatus, 'healthy', 'Online');
      showToast('Lambda service is healthy', 'success');
    } else {
      updateStatusIndicator(elements.lambdaStatus, 'unhealthy', 'Error');
      showToast(`Lambda health check failed: ${result.error}`, 'error');
    }
  } catch (error) {
    updateStatusIndicator(elements.lambdaStatus, 'unhealthy', 'Offline');
    showToast('Lambda service is unreachable', 'error');
  } finally {
    elements.checkLambdaHealth.disabled = false;
  }
}

/**
 * Convert OGG to MP3 using Lambda service
 * @param {string} oggUrl - URL of OGG file
 * @param {string} [outputKey] - Optional custom output key
 */
async function convertOggToMp3(oggUrl, outputKey) {
  // Hide previous results/errors
  elements.lambdaResult.hidden = true;
  elements.lambdaError.hidden = true;
  
  showLoading('Converting OGG to MP3...');
  elements.lambdaConvertBtn.disabled = true;
  
  const body = { inputUrl: oggUrl };
  if (outputKey && outputKey.trim()) {
    body.outputKey = outputKey.trim();
  }
  
  try {
    const result = await makeRequest(CONFIG.lambdaEndpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    
    if (result.isCorsError) {
      // Show CORS error with helpful message
      elements.lambdaErrorMessage.textContent = '❌ CORS Error: The Lambda function needs CORS headers to be accessible from browsers. Please add CORS configuration to the Lambda function or use a server-side proxy.';
      elements.lambdaError.hidden = false;
      showToast('CORS Error - Lambda needs CORS headers configured', 'error');
    } else if (result.ok && result.data.message === 'Transcoding complete') {
      // Show success result
      elements.lambdaResultStatus.textContent = 'Success';
      elements.lambdaResultKey.textContent = result.data.key || 'N/A';
      elements.lambdaResultUrl.textContent = result.data.url || 'N/A';
      elements.lambdaResultUrl.href = result.data.url || '#';
      elements.lambdaResult.hidden = false;
      
      showToast('OGG to MP3 conversion successful!', 'success');
    } else {
      // Show error
      elements.lambdaErrorMessage.textContent = result.error || result.data?.message || 'Conversion failed';
      elements.lambdaError.hidden = false;
      
      showToast('Conversion failed', 'error');
    }
  } catch (error) {
    elements.lambdaErrorMessage.textContent = error.message || 'An unexpected error occurred';
    elements.lambdaError.hidden = false;
    
    showToast('Conversion failed', 'error');
  } finally {
    hideLoading();
    elements.lambdaConvertBtn.disabled = false;
  }
}

// ===================================
// Cloudflare Service Functions
// ===================================

/**
 * Check Cloudflare service health
 */
async function checkCloudflareHealth() {
  updateStatusIndicator(elements.cloudflareStatus, 'loading');
  elements.checkCloudflareHealth.disabled = true;
  
  try {
    const result = await makeRequest(`${CONFIG.cloudflareEndpoint}/health`, {
      method: 'GET',
    });
    
    if (result.ok && result.data.status === 'healthy') {
      updateStatusIndicator(elements.cloudflareStatus, 'healthy', 'Healthy');
      showToast('Cloudflare service is healthy', 'success');
    } else {
      updateStatusIndicator(elements.cloudflareStatus, 'unhealthy', 'Error');
      showToast(`Cloudflare health check failed: ${result.error || 'Unknown error'}`, 'error');
    }
  } catch (error) {
    updateStatusIndicator(elements.cloudflareStatus, 'unhealthy', 'Offline');
    showToast('Cloudflare service is unreachable', 'error');
  } finally {
    elements.checkCloudflareHealth.disabled = false;
  }
}

/**
 * Convert WAV to MP3 using Cloudflare service
 * @param {string} wavUrl - URL of WAV file
 */
async function convertWavToMp3(wavUrl) {
  // Hide previous results/errors
  elements.cloudflareResult.hidden = true;
  elements.cloudflareError.hidden = true;
  
  showLoading('Converting WAV to MP3...');
  elements.cloudflareConvertBtn.disabled = true;
  
  try {
    const result = await makeRequest(`${CONFIG.cloudflareEndpoint}/convert`, {
      method: 'POST',
      body: JSON.stringify({ audioUrl: wavUrl }),
    });
    
    if (result.ok && result.data.success) {
      // Show success result
      elements.cloudflareResultStatus.textContent = 'Success';
      elements.cloudflareResultKey.textContent = result.data.key || 'N/A';
      elements.cloudflareResultUrl.textContent = result.data.url || 'N/A';
      elements.cloudflareResultUrl.href = result.data.url || '#';
      
      // Show metadata if available
      if (result.data.metadata && result.data.metadata.processingTime) {
        elements.cloudflareProcessingTime.textContent = `${result.data.metadata.processingTime}ms`;
        elements.cloudflareMetadata.hidden = false;
      } else {
        elements.cloudflareMetadata.hidden = true;
      }
      
      elements.cloudflareResult.hidden = false;
      
      showToast('WAV to MP3 conversion successful!', 'success');
    } else {
      // Show error
      const errorMsg = result.error || result.data?.error || 'Conversion failed';
      elements.cloudflareErrorMessage.textContent = errorMsg;
      elements.cloudflareError.hidden = false;
      
      // Check if retryable
      if (result.data?.retryable) {
        showToast('Container is starting. Please retry in a few seconds.', 'warning');
      } else {
        showToast('Conversion failed', 'error');
      }
    }
  } catch (error) {
    elements.cloudflareErrorMessage.textContent = error.message || 'An unexpected error occurred';
    elements.cloudflareError.hidden = false;
    
    showToast('Conversion failed', 'error');
  } finally {
    hideLoading();
    elements.cloudflareConvertBtn.disabled = false;
  }
}

// ===================================
// Event Listeners
// ===================================

// Lambda health check
elements.checkLambdaHealth.addEventListener('click', checkLambdaHealth);

// Cloudflare health check
elements.checkCloudflareHealth.addEventListener('click', checkCloudflareHealth);

// Lambda form submission
elements.lambdaForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const oggUrl = elements.oggUrlInput.value.trim();
  const outputKey = elements.outputKeyInput.value.trim();
  
  if (!oggUrl) {
    showToast('Please enter an OGG URL', 'warning');
    elements.oggUrlInput.focus();
    return;
  }
  
  await convertOggToMp3(oggUrl, outputKey);
});

// Cloudflare form submission
elements.cloudflareForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const wavUrl = elements.wavUrlInput.value.trim();
  
  if (!wavUrl) {
    showToast('Please enter a WAV URL', 'warning');
    elements.wavUrlInput.focus();
    return;
  }
  
  await convertWavToMp3(wavUrl);
});

// Quick test - Lambda (OGG)
elements.quickTestLambda.addEventListener('click', async () => {
  elements.oggUrlInput.value = CONFIG.sampleOggUrl;
  elements.outputKeyInput.value = '';
  await convertOggToMp3(CONFIG.sampleOggUrl);
});

// Quick test - Cloudflare (WAV)
elements.quickTestCloudflare.addEventListener('click', async () => {
  elements.wavUrlInput.value = CONFIG.sampleWavUrl;
  await convertWavToMp3(CONFIG.sampleWavUrl);
});

// ===================================
// Keyboard Accessibility
// ===================================

// Handle Enter key on buttons
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btn.click();
    }
  });
});

// ===================================
// Initialize
// ===================================

/**
 * Initialize the application
 */
function init() {
  // Check health status on page load (optional - can be commented out)
  // checkLambdaHealth();
  // checkCloudflareHealth();
  
  console.log('Audio Converter Dashboard initialized');
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CONFIG,
    checkLambdaHealth,
    checkCloudflareHealth,
    convertOggToMp3,
    convertWavToMp3,
    showToast,
    showLoading,
    hideLoading,
  };
}
