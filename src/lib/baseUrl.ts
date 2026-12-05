const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

const baseUrl =
  process.env.NODE_ENV === "production" && productionHost
    ? `https://${productionHost}`
    : process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export default baseUrl;
