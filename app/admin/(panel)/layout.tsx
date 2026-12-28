import Sidebar from "@/components/Sidebar";
import { requireAdminPage } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <div className="a-shell">
      <Sidebar appName={APP_NAME} adminName={admin.name} />
      <main className="a-main rise">{children}</main>
    </div>
  );
}
