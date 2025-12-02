/**
 * Selenium Component Tests for Audio Converter Dashboard
 * 
 * These tests verify all UI components and functionality work correctly.
 * Run with: npm test (or npm run test:headless for headless mode)
 */

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');

// Configuration
const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const TIMEOUT = 30000;
const HEADLESS = process.env.HEADLESS === 'true';

// Test results tracking
let passedTests = 0;
let failedTests = 0;
const testResults = [];

/**
 * Create and configure WebDriver
 */
async function createDriver() {
  const options = new chrome.Options();
  
  if (HEADLESS) {
    options.addArguments('--headless');
  }
  
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--window-size=1920,1080');
  
  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();
  
  await driver.manage().setTimeouts({ implicit: 5000 });
  
  return driver;
}

/**
 * Run a single test with error handling
 */
async function runTest(driver, testName, testFn) {
  console.log(`\n🧪 Running: ${testName}`);
  
  try {
    await testFn(driver);
    passedTests++;
    testResults.push({ name: testName, status: 'PASSED' });
    console.log(`   ✅ PASSED: ${testName}`);
  } catch (error) {
    failedTests++;
    testResults.push({ name: testName, status: 'FAILED', error: error.message });
    console.log(`   ❌ FAILED: ${testName}`);
    console.log(`      Error: ${error.message}`);
  }
}

/**
 * Wait for element to be visible and return it
 */
async function waitForElement(driver, testId, timeout = TIMEOUT) {
  const locator = By.css(`[data-testid="${testId}"]`);
  await driver.wait(until.elementLocated(locator), timeout);
  const element = await driver.findElement(locator);
  await driver.wait(until.elementIsVisible(element), timeout);
  return element;
}

/**
 * Wait for element by CSS selector
 */
async function waitForSelector(driver, selector, timeout = TIMEOUT) {
  const locator = By.css(selector);
  await driver.wait(until.elementLocated(locator), timeout);
  const element = await driver.findElement(locator);
  await driver.wait(until.elementIsVisible(element), timeout);
  return element;
}

// ===================================
// TEST SUITES
// ===================================

/**
 * Test Suite: Page Load and Structure
 */
async function testPageLoadAndStructure(driver) {
  // Test: Page loads successfully
  await runTest(driver, 'Page loads successfully', async (d) => {
    await d.get(BASE_URL);
    const title = await d.getTitle();
    assert(title.includes('Audio Converter'), `Expected title to include 'Audio Converter', got '${title}'`);
  });

  // Test: Header is visible
  await runTest(driver, 'Header is visible with logo', async (d) => {
    const header = await waitForSelector(d, '.header');
    const logo = await waitForSelector(d, '.logo h1');
    const logoText = await logo.getText();
    assert(logoText.includes('Audio Converter'), `Expected logo text to include 'Audio Converter', got '${logoText}'`);
  });

  // Test: Subtitle is visible
  await runTest(driver, 'Subtitle displays correct text', async (d) => {
    const subtitle = await waitForSelector(d, '.subtitle');
    const text = await subtitle.getText();
    assert(text.includes('OGG') && text.includes('WAV') && text.includes('MP3'), 
      `Expected subtitle to mention OGG, WAV, and MP3, got '${text}'`);
  });
}

/**
 * Test Suite: Status Cards
 */
async function testStatusCards(driver) {
  // Test: Lambda status card exists
  await runTest(driver, 'Lambda status card is present', async (d) => {
    const card = await waitForElement(d, 'lambda-status-card');
    assert(await card.isDisplayed(), 'Lambda status card should be visible');
  });

  // Test: Cloudflare status card exists
  await runTest(driver, 'Cloudflare status card is present', async (d) => {
    const card = await waitForElement(d, 'cloudflare-status-card');
    assert(await card.isDisplayed(), 'Cloudflare status card should be visible');
  });

  // Test: Lambda health check button exists
  await runTest(driver, 'Lambda health check button is clickable', async (d) => {
    const btn = await waitForElement(d, 'check-lambda-health');
    assert(await btn.isEnabled(), 'Lambda health check button should be enabled');
    const text = await btn.getText();
    assert(text.includes('Health'), `Expected button text to include 'Health', got '${text}'`);
  });

  // Test: Cloudflare health check button exists
  await runTest(driver, 'Cloudflare health check button is clickable', async (d) => {
    const btn = await waitForElement(d, 'check-cloudflare-health');
    assert(await btn.isEnabled(), 'Cloudflare health check button should be enabled');
  });

  // Test: Status indicators start as unknown
  await runTest(driver, 'Status indicators show Unknown initially', async (d) => {
    const lambdaStatus = await waitForElement(d, 'lambda-status');
    const lambdaText = await lambdaStatus.getText();
    assert(lambdaText.includes('Unknown'), `Expected Lambda status to be 'Unknown', got '${lambdaText}'`);
    
    const cloudflareStatus = await waitForElement(d, 'cloudflare-status');
    const cloudflareText = await cloudflareStatus.getText();
    assert(cloudflareText.includes('Unknown'), `Expected Cloudflare status to be 'Unknown', got '${cloudflareText}'`);
  });
}

/**
 * Test Suite: Lambda Converter Form
 */
async function testLambdaConverterForm(driver) {
  // Test: Lambda converter section exists
  await runTest(driver, 'Lambda converter section is present', async (d) => {
    const section = await waitForElement(d, 'lambda-converter');
    assert(await section.isDisplayed(), 'Lambda converter should be visible');
  });

  // Test: Lambda form exists
  await runTest(driver, 'Lambda form is present', async (d) => {
    const form = await waitForElement(d, 'lambda-form');
    assert(await form.isDisplayed(), 'Lambda form should be visible');
  });

  // Test: OGG URL input exists and is functional
  await runTest(driver, 'OGG URL input accepts text', async (d) => {
    const input = await waitForElement(d, 'ogg-url-input');
    await input.clear();
    await input.sendKeys('https://example.com/test.ogg');
    const value = await input.getAttribute('value');
    assert(value === 'https://example.com/test.ogg', `Expected input value to be 'https://example.com/test.ogg', got '${value}'`);
    await input.clear();
  });

  // Test: Output key input exists (optional field)
  await runTest(driver, 'Output key input exists and is optional', async (d) => {
    const input = await waitForElement(d, 'output-key-input');
    assert(await input.isDisplayed(), 'Output key input should be visible');
    const required = await input.getAttribute('required');
    assert(required === null, 'Output key should not be required');
  });

  // Test: Lambda convert button exists
  await runTest(driver, 'Lambda convert button is present and enabled', async (d) => {
    const btn = await waitForElement(d, 'lambda-convert-btn');
    assert(await btn.isEnabled(), 'Lambda convert button should be enabled');
    const text = await btn.getText();
    assert(text.includes('Convert') && text.includes('MP3'), `Expected button to mention conversion, got '${text}'`);
  });

  // Test: Lambda result container is hidden initially
  await runTest(driver, 'Lambda result container is hidden initially', async (d) => {
    const result = await d.findElement(By.css('[data-testid="lambda-result"]'));
    const hidden = await result.getAttribute('hidden');
    assert(hidden !== null, 'Lambda result should be hidden initially');
  });

  // Test: Lambda error container is hidden initially
  await runTest(driver, 'Lambda error container is hidden initially', async (d) => {
    const error = await d.findElement(By.css('[data-testid="lambda-error"]'));
    const hidden = await error.getAttribute('hidden');
    assert(hidden !== null, 'Lambda error should be hidden initially');
  });
}

/**
 * Test Suite: Cloudflare Converter Form
 */
async function testCloudflareConverterForm(driver) {
  // Test: Cloudflare converter section exists
  await runTest(driver, 'Cloudflare converter section is present', async (d) => {
    const section = await waitForElement(d, 'cloudflare-converter');
    assert(await section.isDisplayed(), 'Cloudflare converter should be visible');
  });

  // Test: Cloudflare form exists
  await runTest(driver, 'Cloudflare form is present', async (d) => {
    const form = await waitForElement(d, 'cloudflare-form');
    assert(await form.isDisplayed(), 'Cloudflare form should be visible');
  });

  // Test: WAV URL input exists and is functional
  await runTest(driver, 'WAV URL input accepts text', async (d) => {
    const input = await waitForElement(d, 'wav-url-input');
    await input.clear();
    await input.sendKeys('https://example.com/test.wav');
    const value = await input.getAttribute('value');
    assert(value === 'https://example.com/test.wav', `Expected input value to be 'https://example.com/test.wav', got '${value}'`);
    await input.clear();
  });

  // Test: Cloudflare convert button exists
  await runTest(driver, 'Cloudflare convert button is present and enabled', async (d) => {
    const btn = await waitForElement(d, 'cloudflare-convert-btn');
    assert(await btn.isEnabled(), 'Cloudflare convert button should be enabled');
  });

  // Test: Cloudflare result container is hidden initially
  await runTest(driver, 'Cloudflare result container is hidden initially', async (d) => {
    const result = await d.findElement(By.css('[data-testid="cloudflare-result"]'));
    const hidden = await result.getAttribute('hidden');
    assert(hidden !== null, 'Cloudflare result should be hidden initially');
  });

  // Test: Cloudflare error container is hidden initially
  await runTest(driver, 'Cloudflare error container is hidden initially', async (d) => {
    const error = await d.findElement(By.css('[data-testid="cloudflare-error"]'));
    const hidden = await error.getAttribute('hidden');
    assert(hidden !== null, 'Cloudflare error should be hidden initially');
  });
}

/**
 * Test Suite: Quick Test Section
 */
async function testQuickTestSection(driver) {
  // Test: Quick test section exists
  await runTest(driver, 'Quick test section is present', async (d) => {
    const section = await waitForSelector(d, '.quick-test-section');
    assert(await section.isDisplayed(), 'Quick test section should be visible');
  });

  // Test: Quick test Lambda button exists
  await runTest(driver, 'Quick test Lambda button is present', async (d) => {
    const btn = await waitForElement(d, 'quick-test-lambda-btn');
    assert(await btn.isDisplayed(), 'Quick test Lambda button should be visible');
    assert(await btn.isEnabled(), 'Quick test Lambda button should be enabled');
  });

  // Test: Quick test Cloudflare button exists
  await runTest(driver, 'Quick test Cloudflare button is present', async (d) => {
    const btn = await waitForElement(d, 'quick-test-cloudflare-btn');
    assert(await btn.isDisplayed(), 'Quick test Cloudflare button should be visible');
    assert(await btn.isEnabled(), 'Quick test Cloudflare button should be enabled');
  });
}

/**
 * Test Suite: Loading and Toast Components
 */
async function testLoadingAndToast(driver) {
  // Test: Loading overlay exists but is hidden
  await runTest(driver, 'Loading overlay exists and is hidden', async (d) => {
    const overlay = await d.findElement(By.css('[data-testid="loading-overlay"]'));
    const hidden = await overlay.getAttribute('hidden');
    assert(hidden !== null, 'Loading overlay should be hidden initially');
  });

  // Test: Toast container exists
  await runTest(driver, 'Toast container exists', async (d) => {
    const container = await d.findElement(By.css('[data-testid="toast-container"]'));
    assert(container !== null, 'Toast container should exist');
  });
}

/**
 * Test Suite: Health Check Functionality
 */
async function testHealthCheckFunctionality(driver) {
  // Test: Lambda health check updates status
  await runTest(driver, 'Lambda health check updates status indicator', async (d) => {
    const btn = await waitForElement(d, 'check-lambda-health');
    await btn.click();
    
    // Wait for status to change from Unknown
    await d.sleep(3000);
    
    const status = await waitForElement(d, 'lambda-status');
    const text = await status.getText();
    // Status should change from Unknown to either Online/Healthy or Error/Unhealthy
    assert(!text.includes('Unknown') || text.includes('Checking'), 
      `Expected status to change from Unknown, got '${text}'`);
  });

  // Test: Cloudflare health check updates status
  await runTest(driver, 'Cloudflare health check updates status indicator', async (d) => {
    const btn = await waitForElement(d, 'check-cloudflare-health');
    await btn.click();
    
    // Wait for status to change
    await d.sleep(5000);
    
    const status = await waitForElement(d, 'cloudflare-status');
    const text = await status.getText();
    // Status should change from Unknown
    assert(!text.includes('Unknown') || text.includes('Checking'), 
      `Expected status to change from Unknown, got '${text}'`);
  });
}

/**
 * Test Suite: Form Validation
 */
async function testFormValidation(driver) {
  // Test: Lambda form requires URL
  await runTest(driver, 'Lambda form requires OGG URL input', async (d) => {
    const input = await waitForElement(d, 'ogg-url-input');
    const required = await input.getAttribute('required');
    assert(required !== null, 'OGG URL input should be required');
  });

  // Test: Cloudflare form requires URL
  await runTest(driver, 'Cloudflare form requires WAV URL input', async (d) => {
    const input = await waitForElement(d, 'wav-url-input');
    const required = await input.getAttribute('required');
    assert(required !== null, 'WAV URL input should be required');
  });

  // Test: URL input type validation
  await runTest(driver, 'URL inputs have correct type attribute', async (d) => {
    const oggInput = await waitForElement(d, 'ogg-url-input');
    const oggType = await oggInput.getAttribute('type');
    assert(oggType === 'url', `Expected OGG input type to be 'url', got '${oggType}'`);
    
    const wavInput = await waitForElement(d, 'wav-url-input');
    const wavType = await wavInput.getAttribute('type');
    assert(wavType === 'url', `Expected WAV input type to be 'url', got '${wavType}'`);
  });
}

/**
 * Test Suite: Accessibility
 */
async function testAccessibility(driver) {
  // Test: Form labels exist
  await runTest(driver, 'Form inputs have associated labels', async (d) => {
    const oggLabel = await d.findElement(By.css('label[for="ogg-url"]'));
    assert(oggLabel !== null, 'OGG URL input should have a label');
    
    const wavLabel = await d.findElement(By.css('label[for="wav-url"]'));
    assert(wavLabel !== null, 'WAV URL input should have a label');
  });

  // Test: Buttons have aria-label
  await runTest(driver, 'Health check buttons have aria-label', async (d) => {
    const lambdaBtn = await waitForElement(d, 'check-lambda-health');
    const lambdaAriaLabel = await lambdaBtn.getAttribute('aria-label');
    assert(lambdaAriaLabel !== null, 'Lambda health button should have aria-label');
    
    const cloudflareBtn = await waitForElement(d, 'check-cloudflare-health');
    const cloudflareAriaLabel = await cloudflareBtn.getAttribute('aria-label');
    assert(cloudflareAriaLabel !== null, 'Cloudflare health button should have aria-label');
  });

  // Test: Error containers have role="alert"
  await runTest(driver, 'Error containers have role="alert"', async (d) => {
    const lambdaError = await d.findElement(By.css('[data-testid="lambda-error"]'));
    const lambdaRole = await lambdaError.getAttribute('role');
    assert(lambdaRole === 'alert', `Expected Lambda error role to be 'alert', got '${lambdaRole}'`);
    
    const cloudflareError = await d.findElement(By.css('[data-testid="cloudflare-error"]'));
    const cloudflareRole = await cloudflareError.getAttribute('role');
    assert(cloudflareRole === 'alert', `Expected Cloudflare error role to be 'alert', got '${cloudflareRole}'`);
  });

  // Test: Toast container has aria-live
  await runTest(driver, 'Toast container has aria-live attribute', async (d) => {
    const container = await d.findElement(By.css('[data-testid="toast-container"]'));
    const ariaLive = await container.getAttribute('aria-live');
    assert(ariaLive === 'polite', `Expected aria-live to be 'polite', got '${ariaLive}'`);
  });
}

/**
 * Test Suite: Responsive Design Elements
 */
async function testResponsiveElements(driver) {
  // Test: Converter grid exists
  await runTest(driver, 'Converters grid layout exists', async (d) => {
    const grid = await waitForSelector(d, '.converters-grid');
    assert(await grid.isDisplayed(), 'Converters grid should be visible');
  });

  // Test: Status cards grid exists
  await runTest(driver, 'Status cards grid layout exists', async (d) => {
    const grid = await waitForSelector(d, '.status-cards');
    assert(await grid.isDisplayed(), 'Status cards grid should be visible');
  });

  // Test: Footer exists
  await runTest(driver, 'Footer is present', async (d) => {
    const footer = await waitForSelector(d, '.footer');
    assert(await footer.isDisplayed(), 'Footer should be visible');
  });
}

/**
 * Test Suite: Integration Tests (API calls)
 */
async function testIntegration(driver) {
  // Test: Quick test Lambda fills input and triggers conversion
  await runTest(driver, 'Quick test Lambda populates input field', async (d) => {
    // Navigate fresh to ensure clean state
    await d.get(BASE_URL);
    await d.sleep(1000);
    
    // Scroll to quick test section
    const quickTestSection = await waitForSelector(d, '.quick-test-section');
    await d.executeScript('arguments[0].scrollIntoView({behavior: "instant", block: "center"});', quickTestSection);
    await d.sleep(500);
    
    // Clear the input first
    const input = await waitForElement(d, 'ogg-url-input');
    await input.clear();
    
    // Click quick test button using JavaScript to avoid interception
    const btn = await waitForElement(d, 'quick-test-lambda-btn');
    await d.executeScript('arguments[0].click();', btn);
    
    // Wait for loading to complete
    await d.sleep(500);
    
    // Check if input was populated
    const value = await input.getAttribute('value');
    assert(value.includes('.ogg') || value.includes('file-examples'), `Expected input to be populated with OGG URL, got '${value}'`);
  });

  // Test: Quick test Cloudflare fills input and triggers conversion
  await runTest(driver, 'Quick test Cloudflare populates input field', async (d) => {
    // Navigate fresh to ensure clean state
    await d.get(BASE_URL);
    await d.sleep(1000);
    
    // Scroll to quick test section
    const quickTestSection = await waitForSelector(d, '.quick-test-section');
    await d.executeScript('arguments[0].scrollIntoView({behavior: "instant", block: "center"});', quickTestSection);
    await d.sleep(500);
    
    // Clear the input first
    const input = await waitForElement(d, 'wav-url-input');
    await input.clear();
    
    // Click quick test button using JavaScript to avoid interception
    const btn = await waitForElement(d, 'quick-test-cloudflare-btn');
    await d.executeScript('arguments[0].click();', btn);
    
    // Wait for loading to complete
    await d.sleep(500);
    
    // Check if input was populated
    const value = await input.getAttribute('value');
    assert(value.includes('.wav') || value.includes('file-examples'), `Expected input to be populated with WAV URL, got '${value}'`);
  });
}

// ===================================
// MAIN TEST RUNNER
// ===================================

async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🎯 Audio Converter Dashboard - Selenium Component Tests');
  console.log('='.repeat(60));
  console.log(`\n📍 Testing URL: ${BASE_URL}`);
  console.log(`🖥️  Headless Mode: ${HEADLESS}`);
  console.log('\n' + '-'.repeat(60));

  let driver;
  
  try {
    driver = await createDriver();
    await driver.get(BASE_URL);
    
    // Run all test suites
    await testPageLoadAndStructure(driver);
    await testStatusCards(driver);
    await testLambdaConverterForm(driver);
    await testCloudflareConverterForm(driver);
    await testQuickTestSection(driver);
    await testLoadingAndToast(driver);
    await testFormValidation(driver);
    await testAccessibility(driver);
    await testResponsiveElements(driver);
    await testHealthCheckFunctionality(driver);
    await testIntegration(driver);
    
  } catch (error) {
    console.error('\n❌ Test suite failed to run:', error.message);
    failedTests++;
  } finally {
    if (driver) {
      await driver.quit();
    }
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`\n✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`📋 Total:  ${passedTests + failedTests}`);
  
  if (failedTests > 0) {
    console.log('\n❌ Failed Tests:');
    testResults
      .filter(t => t.status === 'FAILED')
      .forEach(t => console.log(`   - ${t.name}: ${t.error}`));
  }
  
  console.log('\n' + '='.repeat(60));
  
  // Exit with appropriate code
  process.exit(failedTests > 0 ? 1 : 0);
}

// Run tests
runAllTests();
