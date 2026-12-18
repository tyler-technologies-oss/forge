#!/usr/bin/env node
/* eslint-disable no-console */
import { spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile, copyFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EVALS_DIR = dirname(fileURLToPath(import.meta.url));
const PKG_DIR = resolve(EVALS_DIR, '..');
const RESULTS_DIR = join(EVALS_DIR, 'results');
const DEFAULT_MODEL = 'claude-sonnet-5-5';
const FORGE_TOOL_PREFIX = 'mcp__plugin_forge_forge__';
const FILE_TOOLS = new Set(['Read', 'Write', 'Edit', 'MultiEdit']);
const RUN_TIMEOUT_MS = 20 * 60 * 1000;
const MAX_INFRA_ATTEMPTS = 3;
const DISABLED_PLUGINS = ['forge@tyler-forge', 'modern-web-guidance@claude-plugins-official', 'typescript-lsp@claude-plugins-official'];
const DENIED_MCP_SERVERS = ['forge', 'atlassian'];
const PLUGIN_SERVER_NAME = 'plugin:forge:forge';
const INFRA_ERROR_PATTERN = /API Error|overloaded|rate.?limit|ECONN|ETIMEDOUT|socket|fetch failed|network|\b5\d\d\b|timed out|Credit balance|ENOTFOUND/i;
const COPY_SKIP = new Set(['node_modules', 'tests', '.turbo', '.git']);
const USAGE_KEYS = ['input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens', 'output_tokens'];

const log = (...parts) => console.error(`[evals ${new Date().toISOString().slice(11, 19)}]`, ...parts);

const parseArgs = argv => {
  const args = { runs: 3, model: DEFAULT_MODEL, concurrency: 4, label: 'eval' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--server':
        args.server = argv[++i];
        break;
      case '--plugin-src':
        args.pluginSrc = resolve(argv[++i]);
        break;
      case '--label':
        args.label = argv[++i];
        break;
      case '--runs':
        args.runs = Number(argv[++i]);
        break;
      case '--model':
        args.model = argv[++i];
        break;
      case '--concurrency':
        args.concurrency = Number(argv[++i]);
        break;
      case '--prompts':
        args.prompts = argv[++i].split(',').map(Number);
        break;
      case '--compare':
        args.compare = [argv[++i], argv[++i]];
        break;
      case '--rescore':
        args.rescore = argv[++i];
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
};

const median = values => {
  const nums = values.filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (nums.length === 0) {
    return null;
  }
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
};

const sum = values => values.reduce((total, v) => total + (v ?? 0), 0);
const exists = async path => access(path).then(() => true, () => false);

const pool = async (jobs, concurrency, worker) => {
  let next = 0;
  const lanes = Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      await worker(job);
    }
  });
  await Promise.all(lanes);
};

const target = server => {
  if (server.startsWith('stdio:')) {
    return { type: 'stdio', path: resolve(server.slice('stdio:'.length)) };
  }
  return { type: 'http', url: server };
};

const readSourceMcp = async pluginSrc => JSON.parse(await readFile(join(pluginSrc, '.mcp.json'), 'utf8'));

const buildMcpEntry = (server, sourceEntry) => {
  const t = target(server);
  if (t.type === 'http') {
    return { type: 'http', url: t.url };
  }
  const entry = { command: 'node', args: [t.path] };
  if (sourceEntry?.env) {
    entry.env = sourceEntry.env;
  }
  return entry;
};

const preparePlugin = async (pluginSrc, server, destRoot) => {
  const dest = join(destRoot, 'plugin');
  await cp(pluginSrc, dest, { recursive: true, filter: src => !COPY_SKIP.has(basename(src)) });
  const mcpPath = join(dest, '.mcp.json');
  const mcp = JSON.parse(await readFile(mcpPath, 'utf8'));
  mcp.mcpServers = { ...mcp.mcpServers, forge: buildMcpEntry(server, mcp.mcpServers?.forge) };
  await writeFile(mcpPath, `${JSON.stringify(mcp, null, 2)}\n`);
  return dest;
};

const measureServer = async (server, sourceEntry) => {
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
  const t = target(server);
  let transport;
  if (t.type === 'http') {
    const { StreamableHTTPClientTransport } = await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
    transport = new StreamableHTTPClientTransport(new URL(t.url));
  } else {
    const { StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js');
    transport = new StdioClientTransport({ command: 'node', args: [t.path], env: { ...process.env, ...(sourceEntry?.env ?? {}) } });
  }
  const client = new Client({ name: 'forge-evals', version: '1.0.0' });
  try {
    await client.connect(transport);
    const instructions = client.getInstructions() ?? '';
    const { tools } = await client.listTools();
    return {
      instructionsBytes: Buffer.byteLength(instructions),
      toolsListBytes: Buffer.byteLength(JSON.stringify(tools)),
      toolCount: tools.length,
      toolNames: tools.map(tool => tool.name)
    };
  } finally {
    await client.close().catch(() => undefined);
  }
};

let validatorPromise;
const loadValidator = () => {
  validatorPromise ??= (async () => {
    const dist = pathToFileURL(join(PKG_DIR, 'dist')).href;
    const { getMarkupValidationService } = await import(`${dist}/services/markup-validation-service.js`);
    const { getComponentSource } = await import(`${dist}/services/component-source.js`);
    const { getIconSearchService } = await import(`${dist}/services/icon-search-service.js`);
    const service = getMarkupValidationService();
    const iconService = getIconSearchService();
    const source = await getComponentSource();
    return { service, source, iconService };
  })();
  return validatorPromise;
};

const scoreHtml = async html => {
  const { service, source, iconService } = await loadValidator();
  const result = await service.validate({ html, source, framework: 'html', verifyIcons: names => iconService.verifyIcons(names) });
  const errors = result.issues.filter(issue => issue.severity === 'error');
  const warnings = result.issues.filter(issue => issue.severity === 'warning');
  const byRule = {};
  for (const issue of errors) {
    const key = issue.rule ?? issue.kind;
    byRule[key] = (byRule[key] ?? 0) + 1;
  }
  return {
    errors: errors.length,
    warnings: warnings.length,
    errorsByRule: byRule,
    elementCount: result.elementCount,
    issues: result.issues.map(({ rule, kind, severity, tag, name, message }) => ({ rule: rule ?? kind, severity, tag, name, message }))
  };
};

const analyzeStream = events => {
  const init = events.find(e => e.type === 'system' && e.subtype === 'init');
  const result = [...events].reverse().find(e => e.type === 'result');
  const seen = new Set();
  const toolNames = [];
  const toolErrors = [];
  for (const event of events) {
    const content = event.message?.content;
    if (!Array.isArray(content)) {
      continue;
    }
    for (const block of content) {
      if (event.type === 'assistant' && block.type === 'tool_use' && !seen.has(block.id)) {
        seen.add(block.id);
        toolNames.push(block.name);
      }
      if (event.type === 'user' && block.type === 'tool_result' && block.is_error) {
        const text = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
        toolErrors.push(text.slice(0, 300));
      }
    }
  }
  const counts = { forge: 0, toolSearch: 0, file: 0, other: 0 };
  for (const name of toolNames) {
    if (name.startsWith(FORGE_TOOL_PREFIX)) {
      counts.forge++;
    } else if (name === 'ToolSearch') {
      counts.toolSearch++;
    } else if (FILE_TOOLS.has(name)) {
      counts.file++;
    } else {
      counts.other++;
    }
  }
  const usage = result?.usage ?? {};
  const tokens = Object.fromEntries(USAGE_KEYS.map(key => [key, usage[key] ?? 0]));
  return {
    init,
    result,
    toolNames,
    toolErrors,
    counts: { ...counts, total: toolNames.length },
    numTurns: result?.num_turns ?? null,
    durationMs: result?.duration_ms ?? null,
    tokens: { ...tokens, total: sum(Object.values(tokens)) },
    costUsd: result?.total_cost_usd ?? null,
    isError: result?.is_error ?? null
  };
};

const checkInit = init => {
  if (!init) {
    return 'no system/init event in stream';
  }
  const servers = (init.mcp_servers ?? []).filter(s => s.name.toLowerCase().includes('forge'));
  if (servers.length !== 1) {
    return `expected exactly 1 forge MCP server, found ${servers.length}: ${servers.map(s => `${s.name}(${s.status})`).join(', ') || 'none'}`;
  }
  if (servers[0].name !== PLUGIN_SERVER_NAME) {
    return `forge MCP server must come from the plugin (${PLUGIN_SERVER_NAME}), found ${servers[0].name}`;
  }
  if (servers[0].status !== 'connected') {
    return `forge MCP server not connected: ${servers[0].name} is ${servers[0].status}`;
  }
  return null;
};

const runClaude = (prompt, { pluginDir, workDir, model }) =>
  new Promise(resolvePromise => {
    const settings = JSON.stringify({
      enabledPlugins: Object.fromEntries(DISABLED_PLUGINS.map(id => [id, false])),
      deniedMcpServers: DENIED_MCP_SERVERS.map(serverName => ({ serverName }))
    });
    const args = [
      '-p',
      prompt,
      '--plugin-dir',
      pluginDir,
      '--settings',
      settings,
      '--output-format',
      'stream-json',
      '--verbose',
      '--permission-mode',
      'acceptEdits',
      '--allowedTools',
      'mcp__plugin_forge_forge',
      '--model',
      model,
      '--add-dir',
      pluginDir,
      '--no-session-persistence'
    ];
    const env = { ...process.env };
    delete env.CLAUDECODE;
    const child = spawn('claude', args, { cwd: workDir, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, RUN_TIMEOUT_MS);
    child.stdout.on('data', chunk => (stdout += chunk));
    child.stderr.on('data', chunk => (stderr += chunk));
    child.on('error', error => {
      clearTimeout(timer);
      resolvePromise({ stdout, stderr: `${stderr}${error.message}`, code: -1, timedOut });
    });
    child.on('close', code => {
      clearTimeout(timer);
      resolvePromise({ stdout, stderr, code, timedOut });
    });
  });

const parseEvents = stdout =>
  stdout
    .split('\n')
    .filter(Boolean)
    .map(line => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

const executeRun = async ({ prompt, runNumber, config, runDir }) => {
  const root = await mkdtemp(join(tmpdir(), 'forge-eval-'));
  const workDir = join(root, 'work');
  await mkdir(workDir);
  const record = { promptId: prompt.id, scope: prompt.scope, run: runNumber, attempts: 0, infraFailures: [] };
  try {
    const pluginDir = await preparePlugin(config.pluginSrc, config.server, root);
    for (let attempt = 1; attempt <= MAX_INFRA_ATTEMPTS; attempt++) {
      record.attempts = attempt;
      await rm(join(workDir, 'index.html'), { force: true });
      const { stdout, stderr, code, timedOut } = await runClaude(prompt.prompt, { pluginDir, workDir, model: config.model });
      const events = parseEvents(stdout);
      const analysis = analyzeStream(events);
      const initProblem = checkInit(analysis.init);
      let infra = null;
      if (timedOut) {
        infra = 'timed out';
      } else if (initProblem) {
        infra = initProblem;
      } else if (!analysis.result) {
        infra = `no result event (exit ${code}): ${stderr.slice(0, 300)}`;
      } else if (analysis.isError && INFRA_ERROR_PATTERN.test(String(analysis.result.result ?? ''))) {
        infra = `api error: ${String(analysis.result.result).slice(0, 300)}`;
      }
      if (infra && attempt < MAX_INFRA_ATTEMPTS) {
        record.infraFailures.push(infra);
        log(`prompt ${prompt.id} run ${runNumber} infra failure (attempt ${attempt}): ${infra}`);
        continue;
      }
      const streamFile = `${prompt.id}-run${runNumber}.jsonl`;
      await writeFile(join(runDir, streamFile), stdout);
      Object.assign(record, {
        infraFailed: Boolean(infra),
        infraError: infra,
        streamFile,
        mcpServers: analysis.init?.mcp_servers,
        plugins: analysis.init?.plugins,
        toolNames: analysis.toolNames,
        toolErrors: analysis.toolErrors,
        counts: analysis.counts,
        numTurns: analysis.numTurns,
        durationMs: analysis.durationMs,
        tokens: analysis.tokens,
        costUsd: analysis.costUsd,
        isError: analysis.isError,
        finalText: String(analysis.result?.result ?? '').slice(0, 500)
      });
      const htmlPath = join(workDir, 'index.html');
      if (await exists(htmlPath)) {
        const htmlFile = `${prompt.id}-run${runNumber}.html`;
        await copyFile(htmlPath, join(runDir, htmlFile));
        record.htmlFile = htmlFile;
        record.score = await scoreHtml(await readFile(htmlPath, 'utf8'));
        record.failed = record.score.elementCount === 0;
        record.failReason = record.failed ? 'no forge elements in index.html' : undefined;
      } else {
        record.htmlFile = null;
        record.score = null;
        record.failed = true;
        record.failReason = infra ?? 'no index.html written';
      }
      if (infra) {
        record.failed = true;
        record.failReason = infra;
      }
      break;
    }
  } catch (error) {
    record.infraFailed = true;
    record.failed = true;
    record.failReason = `harness error: ${error.stack ?? error}`;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
  return record;
};

const METRICS = {
  forge: r => r.counts?.forge,
  toolSearch: r => r.counts?.toolSearch,
  file: r => r.counts?.file,
  other: r => r.counts?.other,
  totalCalls: r => r.counts?.total,
  turns: r => r.numTurns,
  tokens: r => r.tokens?.total,
  outputTokens: r => r.tokens?.output_tokens,
  costUsd: r => r.costUsd,
  durationSec: r => (r.durationMs == null ? null : r.durationMs / 1000),
  errors: r => r.score?.errors,
  warnings: r => r.score?.warnings
};

const summarize = (runs, promptIds) => {
  const summarizeGroup = group => {
    const usable = group.filter(r => !r.infraFailed);
    const medians = Object.fromEntries(Object.entries(METRICS).map(([name, fn]) => [name, median(usable.map(fn))]));
    return {
      runs: group.length,
      infraFailed: group.filter(r => r.infraFailed).length,
      noHtml: usable.filter(r => !r.htmlFile).length,
      totalCostUsd: sum(group.map(r => r.costUsd)),
      medians
    };
  };
  const prompts = Object.fromEntries(promptIds.map(id => [id, summarizeGroup(runs.filter(r => r.promptId === id))]));
  return { prompts, overall: summarizeGroup(runs) };
};

const fmt = (value, digits = 0) => (value == null ? '-' : Number(value).toFixed(digits));

const printTable = (rows, headers) => {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map(r => String(r[i]).length)));
  const line = cells => cells.map((c, i) => String(c).padStart(widths[i])).join('  ');
  console.log(line(headers));
  console.log(widths.map(w => '-'.repeat(w)).join('  '));
  rows.forEach(r => console.log(line(r)));
};

const printSummary = (data) => {
  const { config, sizes, summary } = data;
  console.log(`\n== ${config.label} (${config.model}, ${config.runs} runs/prompt) ==`);
  const headers = ['prompt', 'scope', 'ok/runs', 'forge', 'tsearch', 'calls', 'tokens', 'cost$', 'turns', 'sec', 'val.err', 'warn'];
  const scopeOf = id => data.runs.find(r => r.promptId === Number(id))?.scope ?? '';
  const row = (id, scope, s) => [
    id,
    scope,
    `${s.runs - s.infraFailed - s.noHtml}/${s.runs}`,
    fmt(s.medians.forge, 1),
    fmt(s.medians.toolSearch, 1),
    fmt(s.medians.totalCalls, 1),
    fmt(s.medians.tokens),
    fmt(s.medians.costUsd, 3),
    fmt(s.medians.turns, 1),
    fmt(s.medians.durationSec),
    fmt(s.medians.errors, 1),
    fmt(s.medians.warnings, 1)
  ];
  const rows = Object.entries(summary.prompts).map(([id, s]) => row(id, scopeOf(id), s));
  rows.push(row('ALL', '', summary.overall));
  printTable(rows, headers);
  console.log(`total cost: $${fmt(summary.overall.totalCostUsd, 2)}  infra-failed runs: ${summary.overall.infraFailed}  runs without index.html: ${summary.overall.noHtml}`);
  if (sizes) {
    console.log(`always-loaded: instructions ${sizes.instructionsBytes} B, tools/list ${sizes.toolsListBytes} B, ${sizes.toolCount} tools`);
  }
};

const writeResults = async (jsonPath, data) => writeFile(jsonPath, `${JSON.stringify(data, null, 2)}\n`);

const compare = async ([aPath, bPath]) => {
  const [a, b] = await Promise.all([aPath, bPath].map(async p => JSON.parse(await readFile(resolve(p), 'utf8'))));
  console.log(`\n== compare: A=${a.config.label} vs B=${b.config.label} (values are medians A -> B, delta) ==`);
  const metrics = [
    ['forge', 'forge', 1],
    ['toolSearch', 'tsearch', 1],
    ['totalCalls', 'calls', 1],
    ['tokens', 'tokens', 0],
    ['costUsd', 'cost$', 3],
    ['errors', 'val.err', 1]
  ];
  const cell = (x, y, digits) => {
    if (x == null || y == null) {
      return `${fmt(x, digits)} -> ${fmt(y, digits)}`;
    }
    const delta = y - x;
    const pct = x === 0 ? '' : ` ${delta >= 0 ? '+' : ''}${((delta / x) * 100).toFixed(0)}%`;
    return `${fmt(x, digits)} -> ${fmt(y, digits)} (${delta >= 0 ? '+' : ''}${fmt(delta, digits)}${pct})`;
  };
  const ids = [...new Set([...Object.keys(a.summary.prompts), ...Object.keys(b.summary.prompts)])];
  const rows = [...ids.map(id => [id, a.summary.prompts[id], b.summary.prompts[id]]), ['ALL', a.summary.overall, b.summary.overall]].map(([id, sa, sb]) => [
    id,
    ...metrics.map(([key, , digits]) => cell(sa?.medians[key], sb?.medians[key], digits))
  ]);
  printTable(rows, ['prompt', ...metrics.map(m => m[1])]);
  if (a.sizes && b.sizes) {
    console.log('\nalways-loaded size:');
    for (const [key, label] of [['instructionsBytes', 'instructions B'], ['toolsListBytes', 'tools/list B'], ['toolCount', 'tool count']]) {
      console.log(`  ${label}: ${cell(a.sizes[key], b.sizes[key], 0)}`);
    }
  }
};

const rescore = async resultsPath => {
  const jsonPath = resolve(resultsPath);
  const data = JSON.parse(await readFile(jsonPath, 'utf8'));
  const runDir = jsonPath.replace(/\.json$/, '');
  for (const run of data.runs) {
    if (!run.htmlFile) {
      continue;
    }
    run.score = await scoreHtml(await readFile(join(runDir, run.htmlFile), 'utf8'));
  }
  data.summary = summarize(data.runs, data.config.promptIds);
  data.rescoredAt = new Date().toISOString();
  await writeResults(jsonPath, data);
  log(`rescored ${jsonPath}`);
  printSummary(data);
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.compare) {
    return compare(args.compare);
  }
  if (args.rescore) {
    return rescore(args.rescore);
  }
  if (!args.server || !args.pluginSrc) {
    throw new Error('Required: --server <url|stdio:/abs/path/to/dist/index.js> and --plugin-src <dir>');
  }
  const allPrompts = JSON.parse(await readFile(join(EVALS_DIR, 'prompts.json'), 'utf8'));
  const prompts = args.prompts ? allPrompts.filter(p => args.prompts.includes(p.id)) : allPrompts;
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const base = `${args.label}-${timestamp}`;
  const runDir = join(RESULTS_DIR, base);
  const jsonPath = join(RESULTS_DIR, `${base}.json`);
  await mkdir(runDir, { recursive: true });

  const sourceMcp = await readSourceMcp(args.pluginSrc);
  const sourceEntry = sourceMcp.mcpServers?.forge;
  const config = {
    label: args.label,
    server: args.server,
    pluginSrc: args.pluginSrc,
    model: args.model,
    runs: args.runs,
    concurrency: args.concurrency,
    promptIds: prompts.map(p => p.id),
    disabledPlugins: DISABLED_PLUGINS,
    startedAt: new Date().toISOString()
  };

  log(`measuring always-loaded size of ${args.server}`);
  const sizes = await measureServer(args.server, sourceEntry);
  log(`instructions ${sizes.instructionsBytes} B, tools/list ${sizes.toolsListBytes} B, ${sizes.toolCount} tools`);

  const jobs = prompts.flatMap(prompt => Array.from({ length: args.runs }, (_, i) => ({ prompt, runNumber: i + 1 })));
  const runs = [];
  const data = { config, sizes, runs, summary: null };
  log(`${jobs.length} runs, concurrency ${args.concurrency}`);
  await pool(jobs, args.concurrency, async job => {
    const record = await executeRun({ ...job, config, runDir });
    runs.push(record);
    runs.sort((x, y) => x.promptId - y.promptId || x.run - y.run);
    data.summary = summarize(runs, config.promptIds);
    await writeResults(jsonPath, data);
    log(
      `prompt ${record.promptId} run ${record.run} done: ${record.failed ? `FAILED (${record.failReason})` : 'ok'} forge=${record.counts?.forge} tokens=${record.tokens?.total} errors=${record.score?.errors ?? '-'} (${runs.length}/${jobs.length})`
    );
  });
  data.config.finishedAt = new Date().toISOString();
  await writeResults(jsonPath, data);
  printSummary(data);
  console.log(`\nresults: ${jsonPath}`);
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
