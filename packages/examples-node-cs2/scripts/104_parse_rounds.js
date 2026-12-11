import { EntityOperation, InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const SIDES = { 2: 'T', 3: 'CT' };

const WIN_REASONS = {
    0: 'in progress',
    1: 'bomb exploded',
    2: 'VIP escaped',
    3: 'VIP killed',
    4: 'Ts escaped',
    5: 'CTs stopped escape',
    6: 'Ts stopped',
    7: 'bomb defused',
    8: 'Ts eliminated',
    9: 'CTs eliminated',
    10: 'draw',
    11: 'hostages rescued',
    12: 'time ran out',
    13: 'hostages not rescued',
    14: 'Ts not escaped',
    15: 'VIP not escaped',
    16: 'game start',
    17: 'Ts surrendered',
    18: 'CTs surrendered',
    19: 'Ts planted',
    20: 'CTs reached hostage'
};

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCSGameRulesProxy', 'CCSTeam' ]
    }));

    const rounds = [ ];

    parser.registerPostInterceptor(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, events) => {
        for (const event of events) {
            if (event.operation !== EntityOperation.UPDATE || event.entity.class.name !== 'CCSGameRulesProxy') {
                continue;
            }

            const changes = event.getChanges();

            if (changes['m_pGameRules.m_totalRoundsPlayed'] === undefined) {
                continue;
            }

            const side = event.entity.getField('m_pGameRules.m_iRoundWinStatus');
            const reason = event.entity.getField('m_pGameRules.m_eRoundWinReason');

            const teams = getTeams(parser.getDemo());
            const winner = teams.find(team => team.side === side) || null;

            rounds.push({
                number: changes['m_pGameRules.m_totalRoundsPlayed'],
                winner: winner === null ? '-' : winner.name,
                side: SIDES[side] || '-',
                reason: WIN_REASONS[reason] || `reason ${reason}`,
                scores: new Map(teams.map(team => [ team.name, team.score ]))
            });
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printRounds(rounds);
})();

function getTeams(demo) {
    const teams = [ ];

    for (const team of demo.getEntitiesByClassName('CCSTeam')) {
        const side = team.getField('m_iTeamNum');

        if (SIDES[side] === undefined) {
            continue;
        }

        teams.push({ side, name: team.getField('m_szClanTeamname'), score: team.getField('m_iScore') });
    }

    return teams;
}

function printRounds(rounds) {
    if (rounds.length === 0) {
        console.log('\nNo rounds');

        return;
    }

    const names = [ ...rounds[0].scores.keys() ];

    const table = new TablePrinter([ 'Round', 'Winner', 'Side', 'Reason', ...names ]);

    for (const round of rounds) {
        table.addRow([ round.number, round.winner, round.side, round.reason, ...names.map(name => round.scores.get(name)) ]);
    }

    console.log('\n=== Rounds ===');

    table.print();
}
