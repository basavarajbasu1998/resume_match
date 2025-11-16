

  export async function uploadRequirement(file) {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://localhost:8001/upload-requirement", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `Request failed: ${res.status}`);
    }

    return await res.json().catch(() => ({
      message: "Upload OK — but server returned no JSON",
    }));

  } catch (error) {
    throw new Error(
      error.message.includes("fetch")
        ? "Cannot reach backend (CORS or server offline)"
        : error.message
    );
  }
}



export async function uploadResume(files) {
  const formData = new FormData();
  
  // Append multiple files with the same field name 'files'
  // This matches the API endpoint expectation: /upload-resumes expects 'files' field
  if (Array.isArray(files)) {
    files.forEach(file => {
      formData.append("files", file);
    });
  } else {
    // Handle single file case
    formData.append("files", files);
  }

  try {
    const res = await fetch("http://localhost:8001/upload-resumes", {
      method: "POST",
      body: formData,
      // Note: Don't set Content-Type header manually when using FormData
      // The browser will set it automatically with the correct boundary
    });

    // Check if the response is ok (status 200-299)
    if (!res.ok) {
      // Try to get error message from response
      let errorMessage = `Upload failed with status ${res.status}`;
      try {
        const errorData = await res.json();
        errorMessage = errorData.message || errorData.detail || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = res.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    // Parse and return the successful response
    const data = await res.json();
    return data;

  } catch (error) {
    // Log error for debugging
    console.error("Upload error:", error);
    
    // Re-throw the error so the component can handle it
    throw error;
  }
}



export async function getAnalysisResults() {
  try {
    const res = await fetch(`http://localhost:8001/analyze`, {
      method: "GET",
      headers: {
        "accept": "application/json",
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `Request failed: ${res.status}`);
    }

    return await res.json();

  } catch (error) {
    throw new Error(
      error.message.includes("fetch")
        ? "Cannot reach backend (CORS or server offline)"
        : error.message
    );
  }
}


export async function resetSystem() {
  try {
    const res = await fetch(`http://localhost:8001/reset`, {
      method: "DELETE",
      headers: {
        "accept": "application/json",
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `Request failed: ${res.status}`);
    }

    return await res.json().catch(() => ({
      message: "Reset OK — but server returned no JSON",
    }));

  } catch (error) {
    throw new Error(
      error.message.includes("fetch")
        ? "Cannot reach backend (CORS or server offline)"
        : error.message
    );
  }
}
