/**
 * A track without a team belongs to the whole match, so it is always selected.
 */
export default function getSelectedTracks(tracks, { key, team }) {
  return tracks.filter((track) => track.team === undefined || (key === undefined ? track.team === team : track.key === key));
}
