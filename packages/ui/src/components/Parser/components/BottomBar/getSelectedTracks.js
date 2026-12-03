export default function getSelectedTracks(tracks, { key, team }) {
  return tracks.filter((track) => key === undefined ? track.team === team : track.key === key);
}
