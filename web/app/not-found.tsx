import { ui } from "../i18n";
import ErrorView from "./ErrorView";
export const metadata = { title: ui.format.pair(ui.errorPage.missing.title, ui.brand.name) };
export default function NotFound() {
  return <ErrorView />;
}
