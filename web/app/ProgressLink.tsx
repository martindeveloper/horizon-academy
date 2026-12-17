import { CircleUserRound } from "lucide-react";
import Link from "next/link";

import { ui } from "../i18n";
export default function ProgressLink({ course }: { course?: string }) {
  return (
    <Link
      className="account"
      aria-label={ui.nav.progress}
      href={course ? "/progress/" + course : "/progress"}
    >
      <CircleUserRound size={17} />
      {ui.nav.progress}
    </Link>
  );
}
