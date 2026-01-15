// Build the frontend (HTML with bundled JS/CSS)
const frontendBuild = await Bun.build({
  entrypoints: ["./app/frontend/index.html"],
  outdir: "./dist/frontend",
  minify: true,
  sourcemap: "none",
});

if (!frontendBuild.success) {
  console.error("Frontend build failed:");
  console.error(frontendBuild.logs);
  process.exit(1);
}

// Build the backend
const backendBuild = await Bun.build({
  entrypoints: ["./app/index.ts"],
  outdir: "./dist",
  target: "bun",
  minify: true,
  sourcemap: "none",
});

if (!backendBuild.success) {
  console.error("Backend build failed:");
  console.error(backendBuild.logs);
  process.exit(1);
}

console.log("Success");
