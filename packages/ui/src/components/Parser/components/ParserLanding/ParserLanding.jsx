import ArticleIcon from '@mui/icons-material/Article';
import BugReportIcon from '@mui/icons-material/BugReport';
import CategoryIcon from '@mui/icons-material/Category';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EmailIcon from '@mui/icons-material/Email';
import GroupsIcon from '@mui/icons-material/Groups';
import InfoIcon from '@mui/icons-material/Info';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import StorageIcon from '@mui/icons-material/Storage';
import { Box, Divider, Link, Paper, Typography } from '@mui/material';
import { cyan } from '@mui/material/colors';

import { TAB_LABELS } from '../../tabLabels';
import { BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, ICON_SIZE, SURFACE_COLORS } from '../../theme';

const PROJECT_DOCUMENTATION_URL = 'https://github.com/Igor-Losev/deadem/blob/main/README.md';
const PROJECT_ISSUES_URL = 'https://github.com/Igor-Losev/deadem/issues';
const PROJECT_RELEASES_URL = 'https://github.com/Igor-Losev/deadem/releases';
const PROJECT_DESCRIPTION = 'Live demo of the deadem libraries, which parse and play back Source 2 replays of Deadlock, Dota 2 and Counter-Strike 2 in Node.js and browsers.';

const FEATURES = [
  {
    color: COLORS.accent,
    description: 'Play, pause, seek and step by tick.',
    icon: <PlayCircleIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: 'Player'
  },
  {
    color: cyan.A400,
    description: 'Kills, deaths, assists and more.',
    icon: <GroupsIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.summary
  },
  {
    color: COLORS.jsonBoolean,
    description: 'The last 100 packets and their messages.',
    icon: <EmailIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.packets
  },
  {
    color: COLORS.jsonNumber,
    description: 'Entities by class, with fields.',
    icon: <CategoryIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.entities
  },
  {
    color: COLORS.jsonString,
    description: 'Every table with its entries.',
    icon: <StorageIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.stringtables
  },
  {
    color: COLORS.accent,
    description: 'Player input per slot: buttons, view angles, movement.',
    icon: <KeyboardIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.usercommands
  },
  {
    color: cyan.A400,
    description: 'What changed at the current tick.',
    icon: <CompareArrowsIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.diff
  },
  {
    color: COLORS.jsonBoolean,
    description: 'Tick rate, map and game build.',
    icon: <InfoIcon sx={{ fontSize: ICON_SIZE.md }} />,
    title: TAB_LABELS.info
  }
];

const PACKAGE_LINKS = [
  {
    description: 'Shared Source 2 engine.',
    href: 'https://www.npmjs.com/package/@deademx/engine',
    label: '@deademx/engine'
  },
  {
    description: 'Deadlock parser and replay player.',
    href: 'https://www.npmjs.com/package/@deademx/deadlock',
    label: '@deademx/deadlock'
  },
  {
    description: 'Counter-Strike 2 parser and replay player.',
    href: 'https://www.npmjs.com/package/@deademx/cs2',
    label: '@deademx/cs2'
  },
  {
    description: 'Dota 2 parser and replay player.',
    href: 'https://www.npmjs.com/package/@deademx/dota2',
    label: '@deademx/dota2'
  }
];

const CARD_SX = {
  backgroundColor: SURFACE_COLORS.header,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  height: '100%',
  px: 1.5,
  py: 1.25
};

function Feature({ color, description, icon, title }) {
  return (
    <Box sx={{ ...CARD_SX, alignItems: 'center', display: 'flex', gap: 1.5 }}>
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: `${color}14`,
          borderRadius: `${BORDER_RADIUS_PX.large}px`,
          color,
          display: 'flex',
          flexShrink: 0,
          height: 32,
          justifyContent: 'center',
          width: 32
        }}
      >
        {icon}
      </Box>
      <Box display='flex' flexDirection='column' gap={0.5}>
        <Typography variant='body2' color='text.primary' fontFamily={FONT_MONO} fontWeight={600}>
          {title}
        </Typography>
        <Typography variant='caption' color='text.secondary' lineHeight={1.4}>
          {description}
        </Typography>
      </Box>
    </Box>
  );
}

function SectionHeading({ label, mt = 2 }) {
  return (
    <Box alignItems='center' display='flex' gap={1.25} mt={mt} mb={1}>
      <Typography
        color='text.primary'
        fontSize={FONT_SIZE.sm}
        fontWeight={700}
        letterSpacing='0.08em'
        textTransform='uppercase'
      >
        {label}
      </Typography>
      <Divider sx={{ borderColor: `${COLORS.accent}44`, flex: 1 }} />
    </Box>
  );
}

function PackageLink({ description, href, label }) {
  return (
    <Link
      href={href}
      sx={{ borderRadius: `${BORDER_RADIUS_PX.large}px`, color: 'inherit', display: 'block' }}
      target='_blank'
      underline='none'
    >
      <Box
        sx={{
          ...CARD_SX,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          transition: 'background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
          '&:hover': {
            backgroundColor: `${COLORS.accent}18`,
            borderColor: `${COLORS.accent}88`,
            transform: 'translateY(-1px)'
          }
        }}
      >
        <Typography
          variant='body2'
          color='text.primary'
          fontFamily={FONT_MONO}
          fontWeight={600}
          sx={{ wordBreak: 'break-word' }}
        >
          {label}
        </Typography>
        <Typography variant='caption' color='text.secondary' lineHeight={1.4}>
          {description}
        </Typography>
      </Box>
    </Link>
  );
}

export default function ParserLanding({ library }) {
  const resourceLinks = [
    { icon: ArticleIcon, label: 'Documentation', href: library?.documentationUrl ?? PROJECT_DOCUMENTATION_URL },
    { icon: BugReportIcon, label: 'Issues', href: library?.issuesUrl ?? PROJECT_ISSUES_URL },
    { icon: NewReleasesIcon, label: 'Releases', href: library?.releasesUrl ?? PROJECT_RELEASES_URL }
  ];

  return (
    <Box display='flex' justifyContent='center' minHeight={0} mb={2}>
      <Paper elevation={0} sx={{ maxWidth: 680, overflow: 'auto', p: 4 }}>
        <Box display='flex' alignItems='center' gap={1} mb={2}>
          <RocketLaunchIcon sx={{ color: COLORS.accent, fontSize: ICON_SIZE.md }} />
          <Typography component='h2' variant='subtitle1' fontWeight={600} color='text.primary'>
            {library?.title ?? 'Deadem Explorer'}
          </Typography>
        </Box>

        <Divider />

        <Typography variant='body2' color='text.secondary' mt={2} paragraph>
          {library?.description ?? PROJECT_DESCRIPTION}
        </Typography>
        <Typography variant='body2' color='text.secondary' paragraph>
          Open a <code>.dem</code> file above. The file is parsed in the browser and is not uploaded anywhere.
          Sample replays to download are on the <strong>Library</strong> tab.
        </Typography>

        <SectionHeading label='Features' />
        <Box
          sx={{
            display: 'grid',
            gap: 1,
            gridTemplateColumns: {
              sm: 'repeat(2, minmax(0, 1fr))',
              xs: '1fr'
            }
          }}
        >
          {FEATURES.map((feature) => <Feature key={feature.title} {...feature} />)}
        </Box>

        <SectionHeading label='Packages on npm' />
        <Box
          sx={{
            display: 'grid',
            gap: 1,
            gridTemplateColumns: {
              sm: 'repeat(2, minmax(0, 1fr))',
              xs: '1fr'
            }
          }}
        >
          {PACKAGE_LINKS.map((packageLink) => (
            <PackageLink
              key={packageLink.label}
              {...packageLink}
            />
          ))}
        </Box>

        <SectionHeading label='Project' />
        <Box display='flex' flexWrap='wrap' gap={1}>
          {resourceLinks.map((link) => {
            const ResourceIcon = link.icon;

            return (
              <Link
                key={link.label}
                color='text.secondary'
                href={link.href}
                sx={{
                  alignItems: 'center',
                  borderRadius: `${BORDER_RADIUS_PX.small}px`,
                  display: 'inline-flex',
                  fontSize: FONT_SIZE.md,
                  fontWeight: 600,
                  gap: 0.75,
                  minHeight: 32,
                  px: 1,
                  transition: 'background-color 140ms ease, color 140ms ease, transform 140ms ease',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    backgroundColor: `${COLORS.accent}14`,
                    color: COLORS.accent,
                    transform: 'translateY(-1px)'
                  },
                  '&:focus-visible': {
                    backgroundColor: `${COLORS.accent}14`,
                    color: COLORS.accent,
                    outline: `1px solid ${COLORS.accent}`,
                    outlineOffset: 2
                  }
                }}
                target='_blank'
                underline='none'
              >
                <ResourceIcon sx={{ fontSize: ICON_SIZE.sm }} />
                {link.label}
              </Link>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
}
