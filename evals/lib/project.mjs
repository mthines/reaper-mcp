/**
 * An empty project at `bpm` in 4/4: no tracks, markers, regions or later tempo changes, so one run cannot
 * read what another left behind (section names on regions, say).
 */
export async function clearProject(reaper, bpm) {
  const tracks = await reaper.call('list_tracks');
  for (let i = tracks.length - 1; i >= 0; i--) await reaper.call('delete_track', { track: i });
  for (const { index } of (await reaper.call('list_regions')).regions) await reaper.call('delete_region', { regionIndex: index });
  for (const { index } of (await reaper.call('list_markers')).markers) await reaper.call('delete_marker', { markerIndex: index });
  for (let i = (await reaper.call('get_tempo_map')).markers.length - 1; i > 0; i--) await reaper.call('delete_tempo_marker', { index: i });
  await reaper.call('set_project_tempo', { bpm });
}
