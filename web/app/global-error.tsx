"use client";
import { ui } from "../i18n";
import ErrorPage from "./error";
import Footer from "./Footer";

import "./style.css";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang={ui.language} suppressHydrationWarning>
      <body>
        <ErrorPage retry={retry} />
        <Footer />
      </body>
    </html>
  );
}
