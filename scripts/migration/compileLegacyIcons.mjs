import { createRequire } from "module";
import { join } from "path";
import ts from "typescript";

// Emitting inside node_modules keeps the output git-ignored while letting
// `react` resolve from the project's own dependencies.
const OUT_DIR_SEGMENTS = ["node_modules", ".cache", "js-pretty-icons-migration"];

const formatDiagnostics = (diagnostics, root) =>
  ts.formatDiagnostics(diagnostics, {
    getCanonicalFileName: (fileName) => fileName,
    getCurrentDirectory: () => root,
    getNewLine: () => "\n",
  });

const compileLegacyIcons = (root) => {
  const outDir = join(root, ...OUT_DIR_SEGMENTS);
  const program = ts.createProgram(
    [
      join(root, "src", "registry", "iconRegistry.ts"),
      join(root, "src", "testUtils", "extractIconGeometry.ts"),
    ],
    {
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      skipLibCheck: true,
      noEmit: false,
      outDir,
      rootDir: join(root, "src"),
    }
  );

  const result = program.emit();
  const diagnostics = [
    ...ts.getPreEmitDiagnostics(program),
    ...result.diagnostics,
  ];

  if (result.emitSkipped || diagnostics.length > 0) {
    throw new Error(
      `TypeScript compilation failed:\n${formatDiagnostics(diagnostics, root)}`
    );
  }

  return createRequire(join(outDir, "index.js"));
};

export { compileLegacyIcons };
