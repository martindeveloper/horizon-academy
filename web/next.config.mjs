export default {
  devIndicators: false,
  async rewrites() {
    return ["practice", "lessons", "results", "backup", "learn", "exam"].map((path) => ({
      source: "/" + path + "/:rest*",
      destination: "/",
    }));
  },
};
