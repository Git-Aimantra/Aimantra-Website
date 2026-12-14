import { Navigate } from "react-router-dom";

export const metadata = {
  title: "Admin login | AI Mantra",
  robots: { index: false, follow: false },
};

/** Legacy Next.js route stub; login lives at /admin/login. */
export default function Page() {
  return <Navigate to="/admin/login" replace />;
}
