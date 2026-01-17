// Build CSS first
const cssProcess = Bun.spawn([
  "bunx",
  "postcss",
  "./app/frontend/style.css",
  "-o",
  "./app/frontend/output.css",
]);

await cssProcess.exited;

if (cssProcess.exitCode !== 0) {
  console.error("CSS build failed");
  process.exit(1);
}

console.log("CSS built successfully");

// Build the frontend (HTML with bundled JS/CSS)
const frontendBuild = await Bun.build({
  entrypoints: ["./app/frontend/index.html"],
  outdir: "./dist/frontend",
  minify: true,
  sourcemap: "none",
  env: "PUBLIC_*",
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
  sourcemap: "external",
  external: ["playwright"],
  naming: {
    entry: "[name]-[hash].[ext]",
    chunk: "[name]-[hash].[ext]",
    asset: "[name]-[hash].[ext]",
  },
});

//
if (!backendBuild.success) {
  console.error("Backend build failed:");
  console.error(backendBuild.logs);
  process.exit(1);
}

console.log("Success");
