import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/data/TablePrinter.js';

const GAME_STATE_IN_PROGRESS = 7;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_USER_COMMANDS, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController', 'CCitadelPlayerPawn' ]
    }));

    const rows = new Map();

    parser.registerPostInterceptor(InterceptorStage.USER_COMMAND, (demoPacket, messagePacket, events) => {
        const demo = parser.getDemo();

        const rules = demo.getEntitiesByClassName('CCitadelGameRulesProxy')[0] || null;
        const running = rules !== null && rules.getField('m_pGameRules.m_eGameState') === GAME_STATE_IN_PROGRESS && !rules.getField('m_pGameRules.m_bGamePaused');

        for (const event of events) {
            const slot = event.userCommand.slot;
            const state = event.userCommand.state;
            const base = state.base;

            const row = getRow(rows, slot);

            const controller = demo.getEntity(slot + 1);

            if (!running || controller === null || !controller.getField('m_PlayerDataGlobal.m_bAlive') || base?.viewangles === undefined) {
                row.viewX = null;

                continue;
            }

            const viewangles = base.viewangles;

            if (row.viewX !== null) {
                row.viewPath += Math.abs(wrapDegrees(viewangles.x - row.viewX)) + Math.abs(wrapDegrees(viewangles.y - row.viewY));
            }

            if (base.forwardmove !== 0 || base.leftmove !== 0) {
                row.moving += 1;
            }

            if (state.enemyHeroAimedAt !== -1) {
                row.aiming += 1;
                row.targets.set(state.enemyHeroAimedAt, (row.targets.get(state.enemyHeroAimedAt) || 0) + 1);
            }

            row.name = controller.getField('m_iszPlayerName');
            row.commands += 1;
            row.viewX = viewangles.x;
            row.viewY = viewangles.y;
        }
    });

    await parser.parse(reader);

    const demo = parser.getDemo();
    const tickRate = demo.server.tickRate;

    const ranked = [ ...rows.values() ]
        .filter(row => row.commands > 0)
        .sort((a, b) => b.commands - a.commands);

    const table = new TablePrinter([ 'Player', 'Alive (min)', 'View (deg/s)', 'Moving', 'Aiming at enemy', 'Most aimed at' ]);

    for (const row of ranked) {
        const seconds = row.commands / tickRate;

        const moving = `${Formatter.formatNumber(100 * row.moving / row.commands, 1)}%`;
        const aiming = `${Formatter.formatNumber(100 * row.aiming / row.commands, 1)}%`;

        table.addRow([ row.name, Formatter.formatNumber(seconds / 60, 1), Formatter.formatNumber(row.viewPath / seconds, 1), moving, aiming, getTopTarget(demo, row.targets) ]);
    }

    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Input while alive, pauses excluded ===');

    table.print();
})();

function getRow(rows, slot) {
    let row = rows.get(slot) || null;

    if (row === null) {
        row = {
            name: null,
            commands: 0,
            moving: 0,
            aiming: 0,
            targets: new Map(),
            viewPath: 0,
            viewX: null,
            viewY: 0
        };

        rows.set(slot, row);
    }

    return row;
}

function getTopTarget(demo, targets) {
    let pawnIndex = -1;
    let best = 0;

    for (const [ candidate, count ] of targets) {
        if (count > best) {
            pawnIndex = candidate;
            best = count;
        }
    }

    if (pawnIndex === -1) {
        return '—';
    }

    return PlayerNames.getPlayerNameByPawn(demo, demo.getEntity(pawnIndex));
}

function wrapDegrees(degrees) {
    return degrees - 360 * Math.round(degrees / 360);
}
