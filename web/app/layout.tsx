import { ui } from "../i18n/index.ts";
import Footer from "./Footer";
import { ToastProvider } from "./ui/Toast";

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
      <body>
        <ToastProvider>{children}</ToastProvider>
        <Footer />
      </body>
    </html>
  );
}
