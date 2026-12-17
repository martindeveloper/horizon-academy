import { notFound } from "next/navigation";

import { published } from "../../../content/catalog";
import { loadCourse } from "../../../content/load";
import { ui } from "../../../i18n";
import CourseApp from "../../CourseApp";
import { CourseProvider } from "../../CourseContext";

export const dynamicParams = false;
export function generateStaticParams() {
  return published.map(({ id }) => ({ id }));
}
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const info = published.find((course) => course.id === id);
  if (!info) notFound();
  return { title: ui.format.pair(info.title, ui.brand.name), description: info.description };
}
export default async function CoursePage({ params }: Props) {
  const { id } = await params;
  if (!published.some((course) => course.id === id)) notFound();
  return (
    <CourseProvider key={id} data={loadCourse(id)}>
      <CourseApp />
    </CourseProvider>
  );
}
