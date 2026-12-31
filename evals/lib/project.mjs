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
  // A lone marker left after the start goes too; REAPER may keep the start marker, so that one is reset
  if ((await reaper.call('get_tempo_map')).markers[0].position > 0) await reaper.call('delete_tempo_marker', { index: 0 });
  await reaper.call('set_project_tempo', { bpm });
  const [start] = (await reaper.call('get_tempo_map')).markers;
  if (start.timeSigNumerator > 0 && (start.timeSigNumerator !== 4 || start.timeSigDenominator !== 4)) {
    await reaper.call('edit_tempo_marker', { index: 0, timeSigNumerator: 4, timeSigDenominator: 4 });
  }
}

/** Every track's unmuted MIDI notes, as the measures read them */
export async function readMidi(reaper) {
  const map = await reaper.call('get_tempo_map');
  const tempo = map.markers[0]?.bpm ?? (await reaper.call('get_project_info')).tempo;
  const tracks = [];
  for (const track of await reaper.call('list_tracks')) {
    const items = [];
    for (const item of (await reaper.call('list_midi_items', { trackIndex: track.index })).items) {
      const { notes } = await reaper.call('get_midi_notes', { trackIndex: track.index, itemIndex: item.itemIndex });
      items.push({
        position: item.position,
        notes: notes.filter((n) => !n.muted).map(({ pitch, velocity, startPosition, duration }) => ({ pitch, velocity, startPosition, duration })),
      });
    }
    if (items.length) tracks.push({ name: track.name, items });
  }
  return { tempo, tracks };
}
