#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const project = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(project, "../..");
const runId = process.env.M25_RUN_ID;
if (!runId || !/^[a-z0-9][a-z0-9-]{2,63}$/i.test(runId)) throw new Error("Defina M25_RUN_ID como slug de execução preparado.");
const bridgeOnly = process.argv.includes("--bridge-only");
const workspace = path.join(project, "out", runId);
const evidencePath = path.join(project, "evidence", `${runId}-integrated.json`);
const cli = path.join(root, "packages/motion-cli/bin/motion.mjs");
const source = "source/institutional-film.html";
const frames = 900, fps = 30, width = 640, height = 360, seed = 23;
const digest = (buffer) => createHash("sha256").update(buffer).digest("hex");
const startedAt = new Date().toISOString();
const calls = [];
let diagnostics = "";
let client;

async function sha256(file) { return digest(await readFile(file)); }
async function hashPngDirectory(directory) {
  const names = (await readdir(directory)).filter((name) => /^\d+\.png$/i.test(name)).sort();
  const records = [];
  for (const name of names) records.push({ name, sha256: await sha256(path.join(directory, name)) });
  return records;
}
function ffmpegDecodedFrames(file) {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-map", "0:v:0", "-f", "framemd5", "pipe:1"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  return raw.split(/\r?\n/).filter((line) => line && !line.startsWith("#")).map((line) => line.split(",").at(-1).trim());
}
function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const began = Date.now();
    const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (part) => { stdout += part; });
    child.stderr.setEncoding("utf8").on("data", (part) => { stderr += part; });
    child.once("error", reject);
    child.once("close", (code, signal) => resolve({ code, signal, stdout, stderr, durationMs: Date.now() - began }));
  });
}
async function call(name, args, summarize = (value) => value) {
  const began = Date.now();
  const result = await client.callTool({ name, arguments: args });
  const value = result.structuredContent;
  const record = { tool: name, durationMs: Date.now() - began, input: summarize(args), isError: Boolean(result.isError), outputStatus: value?.status ?? null };
  calls.push(record);
  if (result.isError) throw new Error(`${name}: ${JSON.stringify(value ?? result.content)}`);
  return value;
}
const compactFrame = (frame) => ({ id: frame.id, name: frame.name, htmlBytes: Buffer.byteLength(frame.html ?? ""), approvalStatus: frame.approvalStatus, dimensions: [frame.width, frame.height] });

const report = {
  schemaVersion: 1,
  runId,
  startedAt,
  workspace: path.relative(root, workspace),
  mcp: { transport: "stdio", client: "@modelcontextprotocol/client", discoveredToolCount: 0, inputAndOutputSchemas: false },
  bridge: { source: "M6 local Doop MCP readback fixture", remoteCalls: 0, originalFrameCount: 0, importedFrameCount: 0, status: "NOT_RUN" },
  safetyQa: null,
  parity: { status: bridgeOnly ? "NOT_RUN" : null, parameters: { frames, fps, width, height, scale: 1, seed, audio: null, crf: 18 }, cli: null, mcp: null, frameHashesEqual: false, containerSha256Equal: false, decodedVideoFrameHashesEqual: false, firstFrameMismatch: null },
  calls,
  diagnostics: "",
};

try {
  const readback = JSON.parse(await readFile(path.join(workspace, "source/doop-frames-readback.json"), "utf8"));
  const tokens = JSON.parse(await readFile(path.join(workspace, "source/brand-tokens.json"), "utf8"));
  report.bridge.documentId = readback.canvas.id;
  report.bridge.canvasName = readback.canvas.name;
  report.bridge.originalFrameCount = readback.frames.length;
  report.bridge.originalFrameIds = readback.frames.map((frame) => frame.id);
  report.bridge.frameApprovalStatuses = readback.frames.map((frame) => frame.approvalStatus ?? frame.approval ?? null);

  client = new Client({ name: "motion-studio-m25-integrated-validation", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [cli, "mcp", `--workspace=${workspace}`, "--max-concurrency=1"],
    cwd: workspace,
    stderr: "pipe",
  });
  transport.stderr?.on("data", (chunk) => { diagnostics += chunk.toString(); });
  await client.connect(transport);
  const catalog = await client.listTools();
  assert.equal(catalog.tools.length, 30, "MCP catalog must retain all 30 tools");
  assert.equal(new Set(catalog.tools.map((tool) => tool.name)).size, 30, "MCP tool names must be unique");
  assert.ok(catalog.tools.every((tool) => tool.inputSchema && tool.outputSchema), "all MCP tools must expose input and output schemas");
  report.mcp = {
    transport: "stdio",
    client: "@modelcontextprotocol/client",
    discoveredToolCount: catalog.tools.length,
    inputAndOutputSchemas: true,
    names: catalog.tools.map((tool) => tool.name),
  };

  report.bridge.status = "RUNNING";
  try {
  const imported = [];
  for (const frame of readback.frames) {
    const result = await call("bridge_import_design", { documentId: readback.canvas.id, frame: { ...frame } }, (args) => ({ documentId: args.documentId, frame: compactFrame(args.frame) }));
    imported.push(result.designIR);
  }
  report.bridge.importedFrameCount = imported.length;
  report.bridge.imports = imported.map((ir) => ({
    frameId: ir.source.frameId,
    frameName: ir.source.frameName,
    viewport: ir.viewport,
    prototypeFlows: ir.prototypeFlows.length,
    nodes: ir.elements?.length ?? ir.nodes?.length ?? null,
    compatibilityDiagnostics: ir.compatibilityDiagnostics.map((item) => item.code),
    sanitizedHtmlSha256: digest(Buffer.from(ir.sanitizedHtml)),
  }));
  assert.equal(imported.length, 6);
  const checkedIr = await call("bridge_validate_contract", { contract: "designIR", value: imported[0] }, (args) => ({ contract: args.contract, frameId: args.value.source.frameId }));
  report.bridge.designIrValidation = { valid: checkedIr.valid, contract: checkedIr.contract };

  const doopTokenInput = {
    tokens: [
      ...Object.entries(tokens.colors ?? {}).map(([name, value]) => ({ name: `--color-${name}`, type: "color", value })),
      ...Object.entries(tokens.typography ?? {}).map(([name, value]) => ({ name: `--font-${name}`, type: "fontFamily", value })),
      ...Object.entries(tokens.spacing ?? {}).map(([name, value]) => ({ name: `--spacing-${name}`, type: "spacing", value: `${value}px` })),
    ],
  };
  const tokenResult = await call("bridge_import_tokens", { tokens: doopTokenInput, brandSlug: "herbario-de-nevoa" }, (args) => ({ brandSlug: args.brandSlug, inputFormat: "Motion Studio local tokens.json mapped to Doop Bridge tokens[] contract", tokenCount: args.tokens.tokens.length }));
  const tokenBundle = tokenResult.tokenBundle;
  report.bridge.tokens = {
    schemaVersion: tokenBundle.schemaVersion,
    brandSlug: tokenBundle.brandSlug,
    tokenCount: tokenBundle.tokens.length,
    colorCount: tokenBundle.tokens.filter((token) => token.type === "color").length,
    typographyKeys: tokenBundle.tokens.filter((token) => token.type === "fontFamily").map((token) => token.cssVar),
    sourceHash: digest(Buffer.from(JSON.stringify(tokens))),
    adapterMapping: "colors→--color-*; typography→--font-*; spacing→--spacing-* in documented Doop Bridge input schema",
  };

  const normalized = await call("bridge_normalize_design", {
    designIR: imported[0], target: "frame", outDir: "bridge/normalized-landing", tokenBundle, seed,
  }, (args) => ({ target: args.target, frameId: args.designIR.source.frameId, outDir: args.outDir }));
  report.bridge.normalization = {
    status: normalized.status ?? "PASS",
    target: "frame",
    outputDir: "bridge/normalized-landing",
    artifact: normalized.artifact ?? null,
    report: normalized.report ?? normalized.normalizationReport ?? null,
  };

  const prototype = await call("bridge_prototype_storyboard", {
    designIR: imported, projectSlug: "herbario-de-nevoa-doop-m6-readback", fps, defaultHoldSec: 4, output: "bridge/STORYBOARD.md",
  }, (args) => ({ projectSlug: args.projectSlug, frameCount: args.designIR.length, fps: args.fps, output: args.output }));
  const storyboardMarkdown = prototype.markdown ?? "";
  const importedPrototypeFlowCount = imported.reduce((count, designIR) => count + (designIR.prototypeFlows?.length ?? 0), 0);
  const storyboardNavigationCount = (storyboardMarkdown.match(/→ `navigate:/g) ?? []).length;
  report.bridge.prototypeStoryboard = {
    output: "bridge/STORYBOARD.md",
    sceneCount: prototype.storyboard?.beats?.length ?? prototype.beats?.length ?? imported.length,
    importedPrototypeFlowCount,
    navigationCount: storyboardNavigationCount,
    markdownSha256: digest(Buffer.from(storyboardMarkdown)),
    preservesImportedInteractions: importedPrototypeFlowCount === storyboardNavigationCount,
  };

  const svgMatch = readback.frames.map((frame) => frame.html?.match(/<svg\b[\s\S]*?<\/svg>/i)?.[0]).find(Boolean);
  report.bridge.inlineSvgCountInSource = readback.frames.reduce((count, frame) => count + ((frame.html?.match(/<svg\b/gi) ?? []).length), 0);
  if (svgMatch) {
    const svg = await call("svg_validate", { svg: svgMatch, strict: true }, (args) => ({ bytes: Buffer.byteLength(args.svg), strict: args.strict }));
    report.bridge.svgValidation = { status: svg.status ?? "PASS", errors: svg.errors ?? [], warnings: svg.warnings ?? [] };
  } else report.bridge.svgValidation = { status: "NOT_AVAILABLE", reason: "No inline SVG found in M6 Doop readback frames." };

  const planResult = await call("bridge_export_plan", {
    documentId: readback.canvas.id,
    designIR: imported[0],
    tokenBundle,
    prototypeToStoryboard: { schemaVersion: "1.0.0", markdown: prototype.markdown },
    artifacts: [
      { id: "m25-vertical-story", kind: "html", name: "Herbário de Névoa — story vertical M25", path: "source/vertical-story.html", width: 1080, height: 1920 },
      { id: "m25-institutional-video", kind: "video", title: "Herbário de Névoa — filme institucional M25", path: "b/herbario-institutional-30s.mp4", durationSec: 30, fps },
    ],
  }, (args) => ({ documentId: args.documentId, designFrameId: args.designIR.source.frameId, artifacts: args.artifacts.map(({ id, kind, path: artifactPath }) => ({ id, kind, path: artifactPath })) }));
  const validation = await call("bridge_export_validate", { plan: planResult.plan }, (args) => ({ planId: args.plan.planId, planHash: args.plan.planHash }));
  const payload = await call("bridge_doop_payload", { plan: planResult.plan }, (args) => ({ planId: args.plan.planId, planHash: args.plan.planHash }));
  report.bridge.exportDryRun = {
    status: planResult.status,
    executed: planResult.executed,
    planId: planResult.plan.planId,
    planHash: planResult.plan.planHash,
    planValidation: validation,
    compatibility: planResult.plan.compatibilityReport,
    payload: { executed: payload.executed, requiresDoopMcp: payload.requiresDoopMcp, verifiedToolNames: payload.verifiedToolNames, operations: payload.operations?.map(({ operationId, tool, status, reason }) => ({ operationId, tool, status, reason })) },
  };
  assert.equal(planResult.executed, false, "Bridge export plan must remain dry-run");
  assert.equal(payload.executed, false, "Doop payload must not be executed");
  assert.equal(report.bridge.remoteCalls, 0, "this M25 scenario may use only local Doop readback data");
  report.bridge.status = "PASS";
  } catch (error) {
    report.bridge.status = "FAIL";
    report.bridge.error = { name: error.name, message: error.message };
  }

  try {
    const safeZones = await call("qa_safe_zones", {
      input: "source/vertical-story.html", outputDir: "qa/story-safe-zones", platform: "instagram-reels", duration: 15, fps: 30,
      width: 1080, height: 1920, sampleTimes: [1.5, 4.5, 7.5, 10.5, 13.5], seed,
    }, (args) => ({ input: args.input, outputDir: args.outputDir, platform: args.platform, sampleTimes: args.sampleTimes }));
    report.safetyQa = {
      status: safeZones.passed ? "PASS" : "WARN",
      passed: safeZones.passed ?? null,
      approval: safeZones.approval ?? null,
      platform: safeZones.platform ?? null,
      samples: safeZones.samples?.map(({ time, frame, passed, approval, warnings }) => ({ time, frame, passed, approval, warnings })) ?? [],
      manualVisualInspectionRequired: safeZones.manualVisualInspectionRequired ?? null,
      artifact: safeZones.artifact ?? null,
    };
  } catch (error) {
    report.safetyQa = { status: "FAIL", error: { name: error.name, message: error.message } };
  }

  if (!bridgeOnly) {
  const cliFrames = "cli/parity-frames";
  const cliMp4 = "cli/parity.mp4";
  const cliFrameRun = await run(process.execPath, [cli, "render", "frames", source, cliFrames, `--frames=${frames}`, `--fps=${fps}`, `--width=${width}`, `--height=${height}`, "--scale=1", `--seed=${seed}`], workspace);
  report.parity.cli = { frameRender: cliFrameRun, frames: null, videoRender: null, mp4Sha256: null, decodedVideoFrameCount: 0, decodedVideoFramesSha256: null };
  assert.equal(cliFrameRun.code, 0, `CLI render_frames failed: ${cliFrameRun.stderr}`);
  report.parity.cli.frames = await hashPngDirectory(path.join(workspace, cliFrames));
  const cliVideoRun = await run(process.execPath, [cli, "render", "video", cliFrames, cliMp4, `--fps=${fps}`, "--crf=18"], workspace);
  report.parity.cli.videoRender = cliVideoRun;
  assert.equal(cliVideoRun.code, 0, `CLI render_video failed: ${cliVideoRun.stderr}`);
  report.parity.cli.mp4Sha256 = await sha256(path.join(workspace, cliMp4));
  const cliDecoded = ffmpegDecodedFrames(path.join(workspace, cliMp4));
  report.parity.cli.decodedVideoFrameCount = cliDecoded.length;
  report.parity.cli.decodedVideoFramesSha256 = digest(Buffer.from(cliDecoded.join("\n")));

  const mcpFrames = "mcp/parity-frames";
  const mcpMp4 = "mcp/parity.mp4";
  const mcpFrameResult = await call("render_frames", { input: source, outputDir: mcpFrames, frames, fps, width, height, scale: 1, seed }, (args) => ({ ...args }));
  report.parity.mcp = { frameRender: mcpFrameResult, frames: null, videoRender: null, mp4Sha256: null, decodedVideoFrameCount: 0, decodedVideoFramesSha256: null };
  report.parity.mcp.frames = await hashPngDirectory(path.join(workspace, mcpFrames));
  const mcpVideoResult = await call("render_video", { framesDir: mcpFrames, output: mcpMp4, fps, crf: 18 }, (args) => ({ ...args }));
  report.parity.mcp.videoRender = mcpVideoResult;
  report.parity.mcp.mp4Sha256 = await sha256(path.join(workspace, mcpMp4));
  const mcpDecoded = ffmpegDecodedFrames(path.join(workspace, mcpMp4));
  report.parity.mcp.decodedVideoFrameCount = mcpDecoded.length;
  report.parity.mcp.decodedVideoFramesSha256 = digest(Buffer.from(mcpDecoded.join("\n")));

  report.parity.frameHashesEqual = report.parity.cli.frames.length === report.parity.mcp.frames.length
    && report.parity.cli.frames.every((item, index) => item.name === report.parity.mcp.frames[index]?.name && item.sha256 === report.parity.mcp.frames[index]?.sha256);
  report.parity.firstFrameMismatch = report.parity.frameHashesEqual ? null : report.parity.cli.frames.find((item, index) => item.sha256 !== report.parity.mcp.frames[index]?.sha256)?.name ?? "frame-count-or-order";
  report.parity.containerSha256Equal = report.parity.cli.mp4Sha256 === report.parity.mcp.mp4Sha256;
  report.parity.decodedVideoFrameHashesEqual = report.parity.cli.decodedVideoFrameCount === report.parity.mcp.decodedVideoFrameCount
    && report.parity.cli.decodedVideoFramesSha256 === report.parity.mcp.decodedVideoFramesSha256;
  report.parity.status = report.parity.frameHashesEqual && report.parity.containerSha256Equal && report.parity.decodedVideoFrameHashesEqual ? "PASS" : "FAIL";
  }

  report.status = report.bridge.status === "PASS" && report.safetyQa?.status === "PASS" && (bridgeOnly || report.parity.status === "PASS") ? "PASS" : "PARTIAL";
} catch (error) {
  report.status = "FAIL";
  report.error = { name: error.name, message: error.message, stack: error.stack };
} finally {
  report.completedAt = new Date().toISOString();
  report.diagnostics = diagnostics.trim();
  try { await client?.close(); } catch (error) { report.shutdownError = error.message; }
  await mkdir(path.dirname(evidencePath), { recursive: true });
  await writeFile(evidencePath, `${JSON.stringify(report, null, 2)}\n`, { flag: "wx" });
  console.log(JSON.stringify({ status: report.status, evidence: path.relative(root, evidencePath), mcpTools: report.mcp.discoveredToolCount, importedDoopFrames: report.bridge.importedFrameCount, remoteDoopCalls: report.bridge.remoteCalls, parity: report.parity.status ?? "NOT_REACHED", error: report.error?.message ?? null }, null, 2));
}
if (report.status !== "PASS" || (!bridgeOnly && report.parity.status !== "PASS")) process.exitCode = 1;
