import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("2fa/setup", "routes/2fa.setup.tsx"),
  route("2fa/verify", "routes/2fa.verify.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("api/auth/*", "routes/api.auth.$.ts"),
] satisfies RouteConfig;
