import { APP_NAME } from "@/lib/config";
import { pairingRequired } from "@/lib/tablet";
import KioskApp from "./KioskApp";
import "./kiosk.css";

export const metadata = { title: "Check in and out" };
export const dynamic = "force-dynamic";

export default function KioskPage() {
  return <KioskApp appName={APP_NAME} pairing={pairingRequired()} />;
}
