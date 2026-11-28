#!/usr/bin/env node
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(project, "../..");
const runId = process.env.M25_RUN_ID ?? `m25-${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
if (!/^[a-z0-9][a-z0-9-]{2,63}$/i.test(runId)) throw new TypeError("M25_RUN_ID deve ser um slug simples.");
const runRoot = path.join(project, "out", runId);
const audioPath = path.join(runRoot, "audio/herbario-original.wav");
const sourceDir = path.join(runRoot, "source");
const evidencePath = path.join(project, "evidence", `${runId}-prepared.json`);
const sourceFiles = {
  verticalStory: path.join(repo, "projects/m6-herbario-de-nevoa/story/story.html"),
  institutionalFilm: path.join(repo, "projects/m6-herbario-de-nevoa/video/promo.html"),
  brandTokens: path.join(repo, "projects/m6-herbario-de-nevoa/brand/tokens.json"),
  doopReadback: path.join(repo, "projects/m6-herbario-de-nevoa/evidence/doop-lab/doop-frames-readback.json"),
};

function withM25MotionReview(html, kind) {
  const start = html.indexOf("window.__onFrame__=");
  const end = html.indexOf("</script>", start);
  if (start < 0 || end < 0) throw new Error(`Não encontrei o controlador de frames da fonte ${kind}.`);
  const vertical = kind === "vertical";
  const selector = vertical ? ".frame" : ".scene";
  const artSelector = vertical ? ".specimen" : ".scene-art";
  const copySelector = vertical ? ".frame-copy,.fiction,.page-no" : ".scene-copy,.fiction-tag,.folio-number";
  const stemLength = vertical ? 300 : 420;
  const leafLength = vertical ? 150 : 180;
  const petalMin = vertical ? 0.2 : 0.25;
  const driftY = vertical ? 18 : 14;
  const driftX = vertical ? 12 : 9;
  const rotation = vertical ? 1.2 : 1;
  const motionScript = [
    `const scenes=Array.from(document.querySelectorAll(${JSON.stringify(selector)})),canvas=${vertical ? "document.querySelector('.canvas')" : "null"},backgrounds=canvas?scenes.map(el=>getComputedStyle(el).backgroundColor):[];if(canvas)scenes.forEach(el=>el.style.backgroundColor='transparent');`,
    "window.__onFrame__=({frame,totalFrames})=>{",
    `const count=5,span=totalFrames/count,index=Math.min(count-1,Math.floor(frame/span)),p=(frame-index*span)/span,transitionFrames=Math.min(12,Math.floor(span*.2)),edge=transitionFrames/span,half=edge/2,smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};`,
    "if(canvas){if(index>0&&p<edge){const rgb=value=>value.match(/\\d+/g).slice(0,3).map(Number),from=rgb(backgrounds[index-1]),to=rgb(backgrounds[index]),t=smooth(p/edge);canvas.style.backgroundColor='rgb('+from.map((v,i)=>Math.round(v+(to[i]-v)*t)).join(',')+')';}else canvas.style.backgroundColor=backgrounds[index];}",
    `scenes.forEach((el,i)=>{const incoming=i===index&&(index===0||p>=half),outgoing=i===index-1&&index>0&&p<half,active=incoming||outgoing,local=incoming?p:(outgoing?1:0);el.style.opacity=active?'1':'0';el.style.transform=incoming&&index>0&&p<edge?'translateY('+(1-smooth(p/edge))*6+'px)':'translateY(0px)';el.setAttribute('aria-hidden',String(!active));const copyAlpha=incoming&&index>0&&p<edge?smooth((p-half)/half):1;el.querySelectorAll(${JSON.stringify(copySelector)}).forEach(node=>node.style.opacity=String(copyAlpha));`,
    `el.querySelectorAll('.stem').forEach(x=>x.style.strokeDashoffset=String(${stemLength}*(1-Math.min(1,local*1.65))));`,
    `el.querySelectorAll('.leaf').forEach(x=>x.style.strokeDashoffset=String(${leafLength}*(1-Math.min(1,local*1.8))));`,
    `el.querySelectorAll('.petal').forEach(x=>x.style.scale=String(Math.min(1,Math.max(${petalMin},(local-.06)*1.6))));`,
    `const art=el.querySelector(${JSON.stringify(artSelector)});if(art)art.style.transform='translate3d('+Math.sin(local*Math.PI*2)*${driftX}+'px,'+Math.cos(local*Math.PI*2)*${driftY}+'px,0) rotate('+Math.sin(local*Math.PI*2)*${rotation}+'deg)';});};`,
  ].join("");
  return `${html.slice(0, start)}${motionScript}${html.slice(end)}`;
}

await mkdir(path.dirname(runRoot), { recursive: true });
try { await mkdir(runRoot, { recursive: false }); }
catch (error) { if (error.code === "EEXIST") throw new Error(`A execução ${runId} já existe; não sobrescrevi seus artefatos.`); throw error; }
await mkdir(sourceDir, { recursive: true });
await mkdir(path.dirname(audioPath), { recursive: true });
await mkdir(path.dirname(evidencePath), { recursive: true });

const vertical = await readFile(sourceFiles.verticalStory, "utf8");
const verticalLabel = vertical.replace('aria-label="Story vertical de dez segundos, inteiramente fictício"', 'aria-label="Story vertical de quinze segundos, inteiramente fictício"');
if (verticalLabel === vertical) throw new Error("A revisão do rótulo de duração da fonte vertical não encontrou o texto esperado.");
const stagedSources = {
  "vertical-story.html": withM25MotionReview(verticalLabel, "vertical"),
  "institutional-film.html": withM25MotionReview(await readFile(sourceFiles.institutionalFilm, "utf8"), "institutional"),
};
for (const [name, contents] of Object.entries(stagedSources)) await writeFile(path.join(sourceDir, name), contents, { flag: "wx" });
await copyFile(sourceFiles.brandTokens, path.join(sourceDir, "brand-tokens.json"));
await copyFile(sourceFiles.doopReadback, path.join(sourceDir, "doop-frames-readback.json"));

const generated = spawnSync("python3", [path.join(project, "generate_original_audio.py"), audioPath], { encoding: "utf8" });
if (generated.status !== 0) throw new Error(`Geração local de áudio falhou: ${generated.stderr || generated.stdout}`);

const sha256 = async (file) => createHash("sha256").update(await readFile(file)).digest("hex");
const fileEntries = [];
for (const [name, sourcePath] of Object.entries(sourceFiles)) {
  fileEntries.push({ id: name, sourcePath: path.relative(repo, sourcePath), sha256: await sha256(sourcePath) });
}
const evidence = {
  schemaVersion: 1,
  runId,
  preparedAt: new Date().toISOString(),
  repositoryHead: spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8" }).stdout.trim(),
  runRoot: path.relative(repo, runRoot),
  inputs: fileEntries,
  derivatives: {
    verticalHtml: { path: path.relative(repo, path.join(sourceDir, "vertical-story.html")), sha256: await sha256(path.join(sourceDir, "vertical-story.html")), durationSec: 15, fps: 30, frames: 450, width: 1080, height: 1920, seed: 23, motionReview: "M25 derivative-only sequential editorial scene transitions (max 12 frames): canvas background interpolates between scene colors, text changes in sequence without overlap, and the illustration receives 12×18-pixel drift with 1.2-degree rotation." },
    institutionalHtml: { path: path.relative(repo, path.join(sourceDir, "institutional-film.html")), sha256: await sha256(path.join(sourceDir, "institutional-film.html")), durationSec: 30, fps: 30, frames: 900, width: 1280, height: 720, seed: 23, motionReview: "M25 derivative-only sequential editorial scene transitions (max 12 frames): title copy enters after the scene handoff, without overlapping adjacent titles; illustration receives 9×14-pixel drift with one-degree rotation." },
    originalAudio: { path: path.relative(repo, audioPath), sha256: await sha256(audioPath), generatedBy: path.relative(repo, path.join(project, "generate_original_audio.py")), provenance: "Deterministic additive synthesis; no samples, network, paid model, or third-party audio." },
  },
  note: "Only derivative sources and assets were written to the ignored M25 out directory; M6 sources and masters remain unchanged.",
};
await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, { flag: "wx" });
process.stdout.write(`${JSON.stringify(evidence, null, 2)}\n`);
