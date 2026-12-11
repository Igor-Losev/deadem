import { EntityOperation, InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const SIDES = { 2: 'T', 3: 'CT' };

const ECO_LIMIT = 10000;
const FULL_BUY_LIMIT = 20000;
const ROUNDS_PER_HALF = 12;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCSGameRulesProxy', 'CCSPlayerController', 'CCSPlayerPawn', 'CCSTeam' ]
    }));

    const rounds = new Map();

    parser.registerPostInterceptor(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, events) => {
        for (const event of events) {
            if (event.operation !== EntityOperation.UPDATE || event.entity.class.name !== 'CCSGameRulesProxy') {
                continue;
            }

            const round = event.getChanges()['m_pGameRules.m_totalRoundsPlayed'];

            if (round === undefined || round === 0) {
                continue;
            }

            rounds.set(round, getEquipmentValues(parser.getDemo()));
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printEconomy(rounds);
})();

function getEquipmentValues(demo) {
    const values = new Map();

    for (const team of demo.getEntitiesByClassName('CCSTeam')) {
        const side = team.getField('m_iTeamNum');

        if (SIDES[side] === undefined) {
            continue;
        }

        let value = 0;

        for (const controller of demo.getEntitiesByClassName('CCSPlayerController')) {
            if (controller.getField('m_iTeamNum') !== side) {
                continue;
            }

            const pawn = demo.getEntityByHandle(controller.getField('m_hPlayerPawn'));

            if (pawn !== null) {
                value += pawn.getField('m_unFreezetimeEndEquipmentValue');
            }
        }

        values.set(team.getField('m_szClanTeamname') || SIDES[side], value);
    }

    return values;
}

function printEconomy(rounds) {
    const numbers = [ ...rounds.keys() ].sort((a, b) => a - b);
    const names = [ ...rounds.get(numbers[0]).keys() ];

    const table = new TablePrinter([ 'Round', ...names.flatMap(name => [ name, 'Buy' ]) ]);

    for (const number of numbers) {
        const values = rounds.get(number);

        table.addRow([ number, ...names.flatMap(name => [ values.get(name).toLocaleString('en-US'), getBuyType(number, values.get(name)) ]) ]);
    }

    console.log('\n=== Team equipment value at the end of freeze time ===');

    table.print();
}

function getBuyType(round, value) {
    if (round === 1 || round === ROUNDS_PER_HALF + 1) {
        return 'pistol';
    }

    if (value < ECO_LIMIT) {
        return 'eco';
    }

    if (value < FULL_BUY_LIMIT) {
        return 'force';
    }

    return 'full';
}
