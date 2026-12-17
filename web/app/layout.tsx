import { ui } from "../i18n/index.ts";

import "@fontsource-variable/ibm-plex-sans/wght.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource-variable/source-serif-4";

import "@fontsource-variable/source-serif-4/wght-italic.css";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "./style.css";
export const metadata = {
  title: ui.meta.title,
  description: ui.meta.description,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={ui.language} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
          var t;
          try{t=localStorage.getItem("ak1-theme")}catch{}
          document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
        })()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
