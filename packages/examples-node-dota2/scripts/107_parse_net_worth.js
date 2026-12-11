import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import DotaGameClock from '@deademx/examples-common/game/DotaGameClock.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const SAMPLE_INTERVAL_SECONDS = 300;

const TEAMS = { 2: 'Radiant', 3: 'Dire' };
const TEAM_DATA_CLASSES = { 2: 'CDOTA_DataRadiant', 3: 'CDOTA_DataDire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CDOTAGamerulesProxy', ...Object.values(TEAM_DATA_CLASSES) ]
    }));

    const samples = [ ];

    let nextSampleSeconds = SAMPLE_INTERVAL_SECONDS;

    parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, () => {
        const demo = parser.getDemo();
        const seconds = DotaGameClock.getSeconds(demo);

        if (seconds === null || seconds < nextSampleSeconds) {
            return;
        }

        samples.push({ seconds: nextSampleSeconds, netWorth: getNetWorth(demo) });

        nextSampleSeconds += SAMPLE_INTERVAL_SECONDS;
    });

    await parser.parse(reader);

    const demo = parser.getDemo();

    samples.push({ seconds: DotaGameClock.getSeconds(demo), netWorth: getNetWorth(demo) });

    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    const table = new TablePrinter([ 'Time', TEAMS[2], TEAMS[3], 'Lead' ]);

    for (const sample of samples) {
        table.addRow([ Formatter.formatTime(sample.seconds), Formatter.formatNumber(sample.netWorth[2]), Formatter.formatNumber(sample.netWorth[3]), getLead(sample.netWorth) ]);
    }

    console.log('\n=== Team net worth (gold) ===');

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

    for (const [ team, className ] of Object.entries(TEAM_DATA_CLASSES)) {
        for (const player of demo.getEntitiesByClassName(className)[0].getField('m_vecDataTeam')) {
            netWorth[team] += player.m_iNetWorth;
        }
    }

    return netWorth;
}
