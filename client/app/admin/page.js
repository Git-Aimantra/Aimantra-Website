import AdminApp from "../../src/admin/AdminApp";

export const metadata = {
  title: "Admin | AI Mantra",
  robots: { index: false, follow: false },
};

/** Legacy Next.js route stub; the CRA app serves /admin via react-router (AdminApp). */
export default function Page() {
  return <AdminApp />;
}
