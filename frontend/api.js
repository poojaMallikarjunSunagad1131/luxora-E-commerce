const API_URL = "http://127.0.0.1:8000";

export async function getProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Products API error:", error);
    throw error;
  }
}