const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchHealthStatus() {
  const response = await fetch(`${API_BASE_URL}/api/health`);

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

export async function analyzeClientRequest(requestText) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/briefs/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requestText }),
    });
  } catch {
    throw new Error(
      'Could not reach the BriefReady backend server. Make sure the backend is running on http://localhost:5000.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.error || `Analysis request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}
