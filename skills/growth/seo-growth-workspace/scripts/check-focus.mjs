#!/usr/bin/env node

// Check the workspace and flag changes to the evidence behind the current focus.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const USAGE = `Usage:
  node check-focus.mjs <SITE_WORKSPACE> [--require-sources]

Checks that context.md has an "## Outcome" block and strategy.md a "## Current focus" block
with every field filled (shapes in references/setup.md). Exits 1 on missing fields or an unreviewed change to registered decisions.
--require-sources also requires a local decision source (see references/setup.md).
Prints the candidate snapshot but never writes or approves it.
A field may say Unknown; an Unknown system of record makes reading it the first bet.`;

// Field lines a block must carry, as "- Name: value".
const REQUIRED = {
  "context.md": { heading: "## Outcome", fields: ["Outcome", "System of record", "Counting rule", "Coverage", "Capacity", "Google Business Profile"] },
  "strategy.md": { heading: "## Current focus", fields: ["Goal", "Constraint", "Not winnable", "Next decision"] },
};

// Mask examples for matching, keeping indices aligned with the original source.
function prose(lines) {
  let fence;
  return lines.map((line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = null;
      return "";
    }
    if (!marker) return line;
    fence = marker[1];
    return "";
  });
}

// Returns the lines under the first heading that starts with `heading`, up to the next "## ".
function block(lines, heading) {
  const start = lines.findIndex((line) => line.startsWith(heading));
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith("## "));
  return lines.slice(start + 1, end === -1 ? undefined : end);
}

function fieldValue(lines, name) {
  const line = lines.find((entry) => entry.trim().startsWith(`- ${name}:`));
  const value = line?.slice(line.indexOf(":") + 1).trim() ?? "";
  return value && !value.startsWith("<") ? value : null;
}

// Hash selected sections rather than file dates. A release log elsewhere can change daily.
function readDecision(workspace, source) {
  const split = source.indexOf("#");
  const file = split < 0 ? source : source.slice(0, split);
  const heading = split < 0 ? null : source.slice(split + 1);
  if (!file.endsWith(".md") || path.isAbsolute(file) || source.includes("://") ||
      heading === "") throw new Error("expected a relative .md path and optional #Exact heading");
  const text = readFileSync(path.resolve(workspace, file), "utf8").replaceAll("\r\n", "\n").trim();
  if (!heading) return text;
  const lines = text.split("\n");
  const headings = prose(lines).flatMap((line, index) => {
    const match = /^ {0,3}(#{1,6})[ \t]+(.+)$/.exec(line);
    return match ? [{ index, level: match[1].length, title: match[2].trim() }] : [];
  });
  const matches = headings.filter(({ title }) => title === heading);
  if (matches.length !== 1) throw new Error("heading missing or ambiguous");
  const [start] = matches;
  const end = headings.find(({ index, level }) => index > start.index && level <= start.level);
  return lines.slice(start.index + 1, end?.index).join("\n").trim();
}

function checkDecisions(workspace, context, focus, problems, notes) {
  const sources = context.filter((line) => line.startsWith("- Decision source:"))
    .map((line) => line.slice("- Decision source:".length).trim());
  const snapshot = fieldValue(focus, "Decision snapshot");
  if (!sources.length) {
    const required = snapshot || process.argv.includes("--require-sources");
    (required ? problems : notes).push("context.md has no Decision source. Verify current decisions before choosing work.");
    return;
  }
  const hash = createHash("sha256");
  for (const source of sources) {
    try {
      const content = readDecision(workspace, source);
      if (!content) throw new Error("empty decision source");
      hash.update(JSON.stringify([source, content]));
    } catch (error) {
      problems.push(`Decision source "${source}": ${error.code ?? error.message}`);
    }
  }
  if (problems.length) return;
  for (const name of ["Customer and market", "Not winnable"]) hash.update(JSON.stringify(fieldValue(focus, name)));
  const current = hash.digest("hex").slice(0, 16);
  if (current !== snapshot) {
    problems.push("Review decision sources against the market, exclusions and permissions before ranking work.");
    for (const source of sources) console.error(`  Read ${source}`);
    console.error(`Only after reconciliation, record in Current focus:\n- Decision snapshot: ${current}`);
  }
}

function main() {
  const workspace = process.argv[2];
  if (!workspace || workspace === "--help" || workspace === "-h") {
    console.log(USAGE);
    process.exit(workspace ? 0 : 1);
  }
  const problems = [];
  const notes = [];
  let context;
  let focus;
  for (const [file, { heading, fields }] of Object.entries(REQUIRED)) {
    const filePath = path.join(workspace, file);
    if (!existsSync(filePath)) {
      problems.push(`${file} is missing: create it from references/setup.md`);
      continue;
    }
    const text = prose(readFileSync(filePath, "utf-8").split(/\r?\n/));
    const lines = block(text, heading);
    if (file === "context.md") context = text;
    else focus = lines;
    if (!lines) {
      problems.push(`${file} has no "${heading}" block: add it with the fields in references/setup.md`);
      continue;
    }
    for (const name of fields) {
      const value = fieldValue(lines, name);
      if (!value) problems.push(`${file} ${heading}: fill "- ${name}:" (references/setup.md)`);
      if (name === "System of record" && value && /^unknown/i.test(value)) {
        notes.push("System of record is Unknown: look in the business's own systems first; reading it is the first bet");
      }
    }
  }
  if (context && focus) checkDecisions(workspace, context, focus, problems, notes);
  for (const note of notes) console.log(`note: ${note}`);
  if (problems.length > 0) {
    console.error(`check-focus: ${problems.length} issue(s) in ${workspace}`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }
  console.log(`ok: ${workspace} names its outcome, goal, constraint and not-winnable list`);
}

main();
