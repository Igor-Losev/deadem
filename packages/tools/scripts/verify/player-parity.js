// Verifies Parser vs Player parity on seek checkpoints:
// - exact string tables parity (all tables and entries)
// - active user commands parity (cmd number and decoded state)

// npm run verify:player-parity -- --game=deadlock --file=demos/deadlock/143765824-6868.dem
// npm run verify:player-parity -- --game=cs2 --file=demos/cs2/2026-11-26-lynn-vision-vs-parivision-m2-dust2.dem
// npm run verify:player-parity -- --game=dota2 --file=demos/dota2/9107450956.dem

import path from 'node:path';

import Workspace from '../../src/enums/Workspace.js';

import PlayerParityChecker from '../../src/verify/PlayerParityChecker.js';

const { files, game } = parseArguments(process.argv.slice(2));

const workspace = Workspace.parseByFolder(game);

if (workspace === null || !workspace.game) {
    const games = Workspace.getGames().map(item => item.folder).join(', ');

    throw new Error(`Unknown game [ ${game} ], expected one of [ ${games} ]`);
}

const baseDirectory = process.env.INIT_CWD || process.cwd();

let failed = false;

for (let i = 0; i < files.length; i++) {
    const filePath = path.resolve(baseDirectory, files[i]);
    const fileName = path.basename(filePath);

    const checker = new PlayerParityChecker(workspace, filePath);
    const result = await checker.run();

    if (result.mismatches.length > 0) {
        failed = true;

        for (const mismatch of result.mismatches) {
            console.error(`[ ${workspace.code} ] [ ${fileName} ]: ${mismatch}`);
        }
    } else {
        console.log(`[ ${workspace.code} ] [ ${fileName} ]: Verified [ ${result.ticks.length} ] ticks (${result.ticks.join(', ')})`);
    }
}

if (failed) {
    process.exit(1);
}

/**
 * @param {Array<string>} argv
 * @returns {{ files: Array<string>, game: string }}
 */
function parseArguments(argv) {
    const fileValues = [ ];

    let gameValue = null;

    for (let i = 0; i < argv.length; i++) {
        const argument = argv[i];

        if (argument.startsWith('--game=')) {
            gameValue = argument.slice('--game='.length);
        } else if (argument.startsWith('--file=')) {
            const value = argument.slice('--file='.length);

            if (value.length > 0) {
                fileValues.push(value);
            }
        } else {
            throw new Error(`Unknown argument [ ${argument} ]`);
        }
    }

    if (!gameValue) {
        throw new Error('Argument --game=<cs2|deadlock|dota2> is required');
    }

    if (fileValues.length === 0) {
        throw new Error('At least one --file=<path> argument is required');
    }

    return { files: fileValues, game: gameValue };
}
