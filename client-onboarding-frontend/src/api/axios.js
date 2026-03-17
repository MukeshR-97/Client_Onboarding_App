import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api/",
});

/* ---------------- REQUEST INTERCEPTOR ---------------- */

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


/* ---------------- RESPONSE INTERCEPTOR ---------------- */

API.interceptors.response.use(
  (response) => response,

  async (error) => {

    const originalRequest = error.config;

    /* 🔹 TOKEN EXPIRED (401) */

    if (error.response?.status === 401 && !originalRequest?._retry) {

      originalRequest._retry = true;

      const refresh = localStorage.getItem("refresh_token");

      if (refresh) {

        try {

          const res = await axios.post(
            "http://localhost:8000/api/auth/token/refresh/",
            { refresh }
          );

          const newAccess = res.data.access;

          localStorage.setItem("access_token", newAccess);

          /* attach new token */
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;

          return API(originalRequest);

        } catch (refreshError) {

          /* refresh token expired → logout */

          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");

          window.location.href = "/login";

          return Promise.reject(refreshError);
        }

      } else {

        window.location.href = "/login";

        return Promise.reject(error);
      }
    }


    /* 🔹 PERMISSION DENIED (403)
       Let React handle snackbar message
    */

    if (error.response?.status === 403) {

      console.warn("Permission denied:", error.response.data);

      return Promise.reject(error);
    }


    /* 🔹 VALIDATION ERRORS (400) */

    if (error.response?.status === 400) {

      console.warn("Validation error:", error.response.data);

      return Promise.reject(error);
    }


    /* 🔹 SERVER ERRORS */

    if (error.response?.status >= 500) {

      console.error("Server error:", error.response);

      return Promise.reject(error);
    }


    /* 🔹 NETWORK ERROR */

    if (!error.response) {

      console.error("Network error:", error);

      return Promise.reject(error);
    }


    return Promise.reject(error);
  }
);

export default API;