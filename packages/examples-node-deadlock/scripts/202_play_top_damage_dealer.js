import { Player } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const player = new Player();

    await player.load(reader);
    await player.seekToTick(player.getLastTick());

    const top = player.getDemo().getEntitiesByClassName('CCitadelPlayerController')
        .map(controller => ({ name: controller.getField('m_iszPlayerName'), damage: controller.getField('m_PlayerDataGlobal.m_iHeroDamage') }))
        .sort((a, b) => b.damage - a.damage)[0];

    await player.dispose();

    console.log(`Top damage dealer is [ ${top.name} ] with [ ${top.damage} ] damage`);
})();
