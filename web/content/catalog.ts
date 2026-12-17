import catalog from "./catalog.json" with { type: "json" };
export type Listing = {
  id: string;
  code: string;
  title: string;
  description: string;
  state: string;
  illustration: number | "galaxy";
  intro?: string;
  year?: string;
};
export const coursePath = (id: string) => "/courses/" + id;
export const legacyCourse = "ak1";
export const courses: Listing[] = catalog.map((c) => {
  if (typeof c.illustration !== "number" && c.illustration !== "galaxy")
    throw new Error("Neznámá ilustrace: " + c.id);
  return { ...c, illustration: c.illustration };
});
export const published = courses.filter((c) => c.state === "open");
if (
  new Set(courses.map((c) => c.id)).size !== courses.length ||
  courses.some(
    (c) =>
      !/^[a-z][a-z0-9-]*$/.test(c.id) ||
      !["planned", "open"].includes(c.state) ||
      !c.code.trim() ||
      !c.title.trim() ||
      !c.description.trim(),
  )
)
  throw new Error("Neplatný katalog kurzů");
