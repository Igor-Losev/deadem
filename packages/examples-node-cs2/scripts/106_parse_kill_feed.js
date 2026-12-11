import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';

const NO_PLAYER_SLOT = 65535;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name !== 'player_death') {
            return;
        }

        const death = event.values;
        const demo = parser.getDemo();

        const time = Formatter.formatTime(demoPacket.tick / demo.server.tickRate);

        let attacker = 'world';

        if (death.attacker !== NO_PLAYER_SLOT) {
            attacker = PlayerNames.getPlayerName(demo, death.attacker);
        }

        const victim = PlayerNames.getPlayerName(demo, death.userid);

        lines.push(`[${time}] ${attacker.padEnd(20)} → ${victim.padEnd(20)} ${death.weapon.padEnd(12)} ${death.distance.toFixed(1).padStart(6)}m${getFlags(death)}${getAssist(demo, death)}`);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Kill feed ===');

    for (const line of lines) {
        console.log(line);
    }
})();

function getFlags(death) {
    const flags = [ ];

    if (death.headshot) {
        flags.push('HS');
    }

    if (death.noscope) {
        flags.push('NS');
    }

    if (death.attackerblind) {
        flags.push('BLIND');
    }

    if (death.thrusmoke) {
        flags.push('SMOKE');
    }

    if (death.penetrated > 0) {
        flags.push(`WB×${death.penetrated}`);
    }

    if (flags.length === 0) {
        return '';
    }

    return ` [${flags.join(',')}]`;
}

function getAssist(demo, death) {
    if (death.assister === NO_PLAYER_SLOT) {
        return '';
    }

    const assist = ` + ${PlayerNames.getPlayerName(demo, death.assister)}`;

    if (death.assistedflash) {
        return `${assist} (flash)`;
    }

    return assist;
}
