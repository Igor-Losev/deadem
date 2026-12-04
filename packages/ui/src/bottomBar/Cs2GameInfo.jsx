import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

import { useCurrentTick } from '../player/tickStore';

import * as styles from './Cs2GameInfo.styles';

const TEAM_T = 2;
const TEAM_CT = 3;

function readTeam(entity) {
  return {
    m_iScore: entity.getField('m_iScore'),
    m_szClanTeamname: entity.getField('m_szClanTeamname')
  };
}

function readTeams(demo) {
  if (!demo) {
    return null;
  }

  let teamT = null;
  let teamCT = null;

  for (const entity of demo.getEntitiesByClassNameIterator('CCSTeam')) {
    const team = entity.getField('m_iTeamNum');

    if (team === TEAM_T) {
      teamT = entity;
    } else if (team === TEAM_CT) {
      teamCT = entity;
    }
  }

  if (teamT === null || teamCT === null) {
    return null;
  }

  return { teamT: readTeam(teamT), teamCT: readTeam(teamCT) };
}

function TeamLabel({ mirrored = false, name, number, score }) {
  return (
    <Box sx={mirrored ? styles.mirroredTeam : styles.team}>
      <Typography sx={styles.name}>{name}</Typography>
      <Typography sx={styles.getScore(number)}>{score}</Typography>
    </Box>
  );
}

export default function Cs2GameInfo({ demo, fileHeader, seeking, tickStore }) {
  const tick = useCurrentTick(tickStore, !seeking);

  const mapName = fileHeader?.mapName ?? null;
  const teams = useMemo(() => readTeams(demo), [demo, tick]);

  if (teams === null) {
    return null;
  }

  return (
    <Box sx={styles.info}>
      <TeamLabel name={teams.teamT.m_szClanTeamname || 'T'} number={TEAM_T} score={teams.teamT.m_iScore ?? 0} />
      <Typography sx={styles.map}>{mapName || '—'}</Typography>
      <TeamLabel mirrored name={teams.teamCT.m_szClanTeamname || 'CT'} number={TEAM_CT} score={teams.teamCT.m_iScore ?? 0} />
    </Box>
  );
}
