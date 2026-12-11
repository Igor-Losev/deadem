import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DeadlockGameClock from '@deademx/examples-common/game/DeadlockGameClock.js';
import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const SAMPLE_INTERVAL_SECONDS = 300;

const TEAMS = { 2: 'Amber', 3: 'Sapphire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController' ]
    }));

    const samples = [ ];

    let nextSampleSeconds = SAMPLE_INTERVAL_SECONDS;

    parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, () => {
        const demo = parser.getDemo();

        if (DeadlockGameClock.getSeconds(demo) < nextSampleSeconds) {
            return;
        }

        samples.push({ seconds: nextSampleSeconds, netWorth: getNetWorth(demo) });

        nextSampleSeconds += SAMPLE_INTERVAL_SECONDS;
    });

    await parser.parse(reader);

    const demo = parser.getDemo();

    samples.push({ seconds: DeadlockGameClock.getSeconds(demo), netWorth: getNetWorth(demo) });

    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    const table = new TablePrinter([ 'Time', TEAMS[2], TEAMS[3], 'Lead' ]);

    for (const sample of samples) {
        table.addRow([ Formatter.formatTime(sample.seconds), Formatter.formatNumber(sample.netWorth[2]), Formatter.formatNumber(sample.netWorth[3]), getLead(sample.netWorth) ]);
    }

    console.log('\n=== Team net worth (souls) ===');

    table.print();
})();

function getLead(netWorth) {
    const difference = netWorth[3] - netWorth[2];

    if (difference === 0) {
        return '—';
    }

    const leader = difference > 0 ? TEAMS[3] : TEAMS[2];

    return `${leader} +${Formatter.formatNumber(Math.abs(difference))}`;
}

function getNetWorth(demo) {
    const netWorth = { 2: 0, 3: 0 };

    for (const controller of demo.getEntitiesByClassName('CCitadelPlayerController')) {
        const team = controller.getField('m_iTeamNum');

        if (netWorth[team] === undefined) {
            continue;
        }

        netWorth[team] += controller.getField('m_PlayerDataGlobal.m_iGoldNetWorth');
    }

    return netWorth;
}
