const url = process.env.SMOKE_TEST_URL || 'http://localhost:3000/';
const maxAttempts = 10;
const retryDelayMs = 2_000;
let lastError = 'No response';
let succeeded = false;

for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });

    if (response.ok) {
      console.log(`Container smoke test passed: ${url} returned HTTP ${response.status}.`);
      succeeded = true;
      break;
    }

    lastError = `HTTP ${response.status} ${response.statusText}`;
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
  }

  if (attempt < maxAttempts) {
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
  }
}

if (!succeeded) {
  console.error(`Container smoke test failed for ${url} after ${maxAttempts} attempts: ${lastError}`);
  process.exitCode = 1;
}
