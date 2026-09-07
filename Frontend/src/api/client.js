const defaultApiUrl = import.meta.env.PROD
    ? window.location.origin
    : "http://localhost:3000";

const API_URL = (import.meta.env.VITE_API_URL || defaultApiUrl)
    .replace(/\/$/, "");

export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

export const apiRequest = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers,
        },
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message = typeof data === "string"
            ? data.replace(/^Error:\s*/, "")
            : data.message || "Something went wrong. Please try again.";

        throw new ApiError(message, response.status, data);
    }

    return data;
};

export const apiUrl = API_URL;
