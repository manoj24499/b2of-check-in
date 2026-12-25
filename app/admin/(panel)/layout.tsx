import TopBar from "@/components/TopBar";
import { requireAdminPage } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <div className="a-shell">
      <TopBar appName={APP_NAME} />
      <main className="a-main">{children}</main>
    </div>
  );
}
