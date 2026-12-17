import Link from "next/link";

import { ui } from "../i18n";
import { Mark } from "./Atlas";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>
          <Mark />
          {ui.brand.name}
        </span>
        <Link href="/">{ui.directory.courses}</Link>
        <Link href="/progress">{ui.nav.progress}</Link>
      </div>
    </footer>
  );
}
