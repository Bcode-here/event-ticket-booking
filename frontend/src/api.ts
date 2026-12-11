export async function api(path: string, method = "GET", body?: object) {
    const token = localStorage.getItem("token");
    const response = await fetch(`/api${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    });
    if (response.status === 401 && token) {
        localStorage.removeItem("token");
        location.reload();
    }
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error ?? "Cannot reach the server. Please try again.");
    return data;
}