const sections = ["practice", "lessons", "results", "backup", "learn", "exam"];
export default {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/courses/:id/backup", destination: "/progress/:id", permanent: true },
      {
        source: "/",
        has: [{ type: "query", key: "tab" }],
        destination: "/courses/ak1",
        permanent: false,
      },
      ...sections.map((name) => ({
        source: "/" + name + "/:rest*",
        destination: "/courses/ak1/" + name + "/:rest*",
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return sections.map((name) => ({
      source: "/courses/:id/" + name + "/:rest*",
      destination: "/courses/:id",
    }));
  },
};
