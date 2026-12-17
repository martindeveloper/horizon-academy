"use client";
import { ui } from "../i18n";
import ErrorView from "./ErrorView";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <>
      <title>{ui.format.pair(ui.errorPage.failure.title, ui.brand.name)}</title>
      <ErrorView retry={retry} />
    </>
  );
}
