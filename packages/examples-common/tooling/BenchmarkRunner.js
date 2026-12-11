/** @import { Logger as LoggerType, Parser, ParserConfiguration } from '@deademx/engine' */
/** @import DemoFile from '../demos/DemoFile.js' */

import { fork } from 'node:child_process';

import { Logger } from '@deademx/engine';

import Benchmark from './Benchmark.js';
import DemoProvider from '../demos/DemoProvider.js';
import StatsAccumulator from './StatsAccumulator.js';

const CASE_ID = '--bench-case-id=';

/**
 * @public
 * @param {object} options
 * @param {ParserClass} options.Parser
 * @param {DemoFile} options.demoFile
 * @param {number} options.tickRate
 * @param {Array<{id: number, label: string, configuration: ParserConfiguration}>} options.cases
 * @param {number} options.repeats
 * @returns {Promise<void>}
 */
async function runBenchmarks(options) {
    return typeof process.send === 'function' ? runChild(options) : runParent(options);
}

async function runParent({ cases, repeats }) {
    const logger = Logger.CONSOLE_INFO;
    const rows = [];

    logger.info(`Repeats per case: [ ${repeats} ] (isolated)`);

    for (const c of cases) {
        logger.info(`Case [ ${c.id} ]: ${c.label}`);

        const r = await runIsolatedCase(process.argv[1], c.id);

        rows.push({ id: c.id, label: c.label, ...r });

        logger.info(`  ticks/sec=${fmt(r.ticksPerSecond)}, MB/sec=${fmt(r.megabytesPerSecond)}, 30-min=${r.replay30Formatted}s, heap=${fmt(r.memoryHeapPeak)} MB, arrayBuffers=${fmt(r.memoryArrayBuffersPeak)} MB, rss=${fmt(r.memoryRssPeak)} MB`);
    }

    console.log('\nMarkdown rows:');

    for (const r of rows) {
        console.log(`| ${r.id} | ${r.label} | ${fmt(r.ticksPerSecond)} | ${fmt(r.megabytesPerSecond)} | ${r.replay30Formatted} | ${fmt(r.memoryHeapPeak)} | ${fmt(r.memoryArrayBuffersPeak)} | ${fmt(r.memoryRssPeak)} |`);
    }
}

async function runChild({ Parser, demoFile, tickRate, cases, repeats }) {
    if (typeof global.gc !== 'function') {
        throw new Error('Run node with --expose-gc');
    }

    if (cases.length !== 1) {
        throw new Error(`Child expects one case, received ${cases.length}`);
    }

    process.send({ type: 'result', payload: await runBenchmarkCase(Parser, demoFile, tickRate, cases[0], repeats) });
}

function runIsolatedCase(scriptPath, caseId) {
    return new Promise((resolve, reject) => {
        const argv = process.argv.slice(2).filter(a => !a.startsWith(CASE_ID));

        const child = fork(scriptPath, [ `${CASE_ID}${caseId}`, ...argv ], {
            execArgv: [ '--expose-gc' ],
            stdio: [ 'inherit', 'inherit', 'inherit', 'ipc' ]
        });

        let payload = null;

        child.on('message', (/** @type {{ type: string, payload: object }} */ m) => { if (m?.type === 'result') payload = m.payload; });
        child.on('error', reject);
        child.on('exit', (code, signal) => {
            if (signal !== null) reject(new Error(`Case [ ${caseId} ] killed by ${signal}`));
            else if (code !== 0) reject(new Error(`Case [ ${caseId} ] exited with code ${code}`));
            else if (payload === null) reject(new Error(`Case [ ${caseId} ] sent no result`));
            else resolve(payload);
        });
    });
}

async function runBenchmarkCase(Parser, demoFile, tickRate, benchmarkCase, repeats) {
    const benchmark = new Benchmark();

    const heapPeak = new StatsAccumulator();
    const arrayBuffersPeak = new StatsAccumulator();
    const rssPeak = new StatsAccumulator();

    const size = DemoProvider.getSize(demoFile);

    for (let i = 0; i < repeats; i++) {
        const readable = await DemoProvider.read(demoFile);
        const parser = new Parser(benchmarkCase.configuration, Logger.CONSOLE_WARN);

        await benchmark.parse(parser, readable, size);

        const m = parser.getStats().memory;

        push(heapPeak, m.maxHeapUsed);
        push(arrayBuffersPeak, m.maxArrayBufferUsage);
        push(rssPeak, m.maxResidentSetSize);

        await parser.dispose();
        await new Promise(r => { setTimeout(r, 50); });

        global.gc();
    }

    [ heapPeak, arrayBuffersPeak, rssPeak ].forEach(s => s.calculate());

    const result = benchmark.getResult();
    const ticksPerSecond = result.demo.ticksPerSecond;
    const gameSecondsPerSecond = {
        count: ticksPerSecond.count,
        max: ticksPerSecond.max === null ? null : ticksPerSecond.max / tickRate,
        mean: ticksPerSecond.mean / tickRate,
        min: ticksPerSecond.min === null ? null : ticksPerSecond.min / tickRate,
        std: ticksPerSecond.std / tickRate
    };

    return {
        gameSecondsPerSecond,
        megabytesPerSecond: result.demo.megabytesPerSecond,
        memory: result.demo.memory,
        memoryArrayBuffersPeak: arrayBuffersPeak.getResult(),
        memoryHeapPeak: heapPeak.getResult(),
        memoryRssPeak: rssPeak.getResult(),
        replay30Formatted: `~${(30 * 60 / gameSecondsPerSecond.mean).toFixed(2)}`,
        runtime: `Node.js ${process.version}`,
        ticksPerSecond
    };
}

function push(accumulator, bytes) {
    if (bytes !== null) accumulator.push(bytes / (1024 * 1024));
}

function fmt(stats, decimals = 0) {
    const v = stats.mean.toLocaleString('ru-RU', { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
    const std = stats.mean === 0 ? 0 : (stats.std / stats.mean) * 100;

    return `${v} +- ${std.toFixed(2)}%`;
}

/**
 * @typedef {new (configuration?: ParserConfiguration, logger?: LoggerType) => Parser} ParserClass
 */

export default runBenchmarks;
