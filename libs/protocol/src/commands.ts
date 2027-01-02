/**
 * Command types sent from MCP server to Lua bridge via JSON files.
 *
 * Flow: MCP Server → writes command_{id}.json → Lua bridge reads & executes
 */

export interface BridgeCommand {
  id: string;
  type: CommandType;
  params: Record<string, unknown>;
  timestamp: number;
  /** Agent session that sent the command (Claude Code session id, else `pid-<n>`); shown on the bridge status page */
  sessionId?: string;
  /** Project directory of that session */
  sessionDir?: string;
  /** MCP client name, e.g. "claude-code" */
  sessionClient?: string;
}

export type CommandType =
  | 'get_project_info'
  | 'list_tracks'
  | 'get_track_properties'
  | 'set_track_property'
  | 'add_fx'
  | 'remove_fx'
  | 'get_fx_parameters'
  | 'analyze_fx'
  | 'set_fx_parameter'
  | 'set_fx_enabled'
  | 'set_fx_offline'
  | 'read_track_meters'
  | 'read_track_spectrum'
  | 'play'
  | 'stop'
  | 'record'
  | 'get_transport_state'
  | 'set_cursor_position'
  | 'open_phone_remote'
  | 'list_available_fx'
  | 'search_fx'
  | 'get_fx_preset_list'
  | 'set_fx_preset'
  | 'snapshot_save'
  | 'snapshot_restore'
  | 'snapshot_list'
  | 'snapshot_delete'
  | 'snapshot_edit'
  | 'get_track_routing'
  | 'read_track_lufs'
  | 'read_track_correlation'
  | 'read_track_crest'
  // Selection & navigation
  | 'get_selected_tracks'
  | 'get_time_selection'
  | 'set_time_selection'
  // Markers & regions
  | 'list_markers'
  | 'list_regions'
  | 'add_marker'
  | 'add_region'
  | 'delete_marker'
  | 'delete_region'
  // Tempo
  | 'get_tempo_map'
  // Envelopes
  | 'get_track_envelopes'
  | 'get_envelope_points'
  | 'insert_envelope_point'
  | 'insert_envelope_points'
  | 'delete_envelope_point'
  | 'create_track_envelope'
  | 'set_envelope_properties'
  | 'clear_envelope'
  | 'remove_envelope_points'
  | 'edit_envelope_points'
  | 'list_automation_items'
  | 'insert_automation_item'
  | 'set_automation_item'
  | 'delete_automation_item'
  // Mixing depth
  | 'set_automation_mode'
  | 'get_fx_param_modulation'
  | 'set_fx_param_modulation'
  | 'get_fx_pins'
  | 'set_fx_pins'
  | 'list_monitoring_fx'
  | 'add_monitoring_fx'
  | 'set_monitoring_fx'
  | 'remove_monitoring_fx'
  | 'freeze_tracks'
  | 'unfreeze_tracks'
  | 'apply_fx_to_items'
  | 'add_stretch_markers'
  | 'edit_stretch_markers'
  | 'quantize_audio'
  | 'align_audio_to_guide'
  // MIDI editing
  | 'create_midi_item'
  | 'list_midi_items'
  | 'get_midi_notes'
  | 'analyze_midi'
  | 'insert_midi_note'
  | 'insert_midi_notes'
  | 'edit_midi_note'
  | 'edit_midi_notes'
  | 'delete_midi_note'
  | 'quantize_midi'
  | 'transform_midi'
  | 'import_midi_file'
  | 'get_midi_cc'
  | 'insert_midi_cc'
  | 'delete_midi_cc'
  | 'set_midi_item_properties'
  | 'get_midi_item_properties'
  // Media item editing
  | 'list_media_items'
  | 'get_media_item_properties'
  | 'set_media_item_properties'
  | 'set_media_items_properties'
  | 'split_media_item'
  | 'delete_media_item'
  | 'move_media_item'
  | 'trim_media_item'
  | 'add_stretch_marker'
  | 'get_stretch_markers'
  | 'delete_stretch_marker'
  // Arrangement
  | 'copy_media_items'
  | 'insert_time'
  | 'remove_time'
  | 'copy_section'
  | 'process_items'
  // Composite batch tools
  | 'set_multiple_track_properties'
  | 'setup_fx_chain'
  | 'set_multiple_fx_parameters'
  // Plan executor
  | 'run_plan'
  // Actions proxy + selection setters
  | 'search_actions'
  | 'get_action'
  | 'run_action'
  | 'set_selected_tracks'
  | 'get_selected_items'
  | 'set_selected_items'
  // Recording setup, fixed lanes and comping
  | 'get_record_setup'
  | 'set_track_record'
  | 'set_record_mode'
  | 'get_track_lanes'
  | 'set_track_lanes'
  | 'comp_lanes'
  // Track structure + routing setters
  | 'add_track'
  | 'delete_track'
  | 'move_track'
  | 'set_track_folder'
  | 'set_track_info'
  | 'set_track_group'
  | 'add_send'
  | 'set_send'
  | 'remove_send'
  | 'add_hardware_output'
  // Items, takes, take FX and FX housekeeping
  | 'insert_audio_file'
  | 'insert_stem_tracks'
  | 'list_takes'
  | 'set_active_take'
  | 'get_take_fx'
  | 'add_take_fx'
  | 'remove_take_fx'
  | 'set_take_fx_parameter'
  | 'get_item_appearance'
  | 'set_item_color'
  | 'set_item_fades'
  | 'move_fx'
  | 'copy_fx'
  | 'rename_fx'
  | 'save_fx_chain'
  | 'load_fx_chain'
  | 'list_fx_chains'
  | 'save_track_template'
  | 'insert_track_template'
  | 'list_track_templates'
  // Live MIDI output
  | 'send_midi_cc'
  | 'send_midi_pc'
  | 'send_midi_note'
  // Project ops, tempo map and marker editing
  | 'undo_project'
  | 'redo_project'
  | 'save_project'
  | 'get_render_settings'
  | 'set_render_settings'
  | 'render_project'
  | 'render_versions'
  | 'get_project_settings'
  | 'set_project_settings'
  | 'add_tempo_marker'
  | 'edit_tempo_marker'
  | 'delete_tempo_marker'
  | 'set_project_tempo'
  | 'edit_marker'
  | 'edit_region'
  // Semantic audio analysis (requires Python sidecar)
  | 'render_track_to_wav'
  | 'render_tracks_to_wav'
  // Removes the meters measure_tracks / read_track_* inserted
  | 'remove_mcp_meters'
  // Extension plumbing (internal, never public MCP tools): saved plugin state, and the Lua commands an extension ships
  | 'get_fx_state'
  | 'set_fx_state'
  | 'extension_call';

/**
 * Tools the server composes itself (sidecar analysis) and logs on the bridge's status page with `_log_result`
 * (`logToolResult()` in the server's `tool-log.ts`), so the page's log shows them like bridge commands.
 */
export type LoggedTool =
  | 'analyze_track_offline'
  | 'analyze_audio_file'
  | 'measure_track_alignment'
  | 'verify_edit'
  | 'analyze_track_aesthetics'
  | 'analyze_loudness_curve'
  | 'analyze_stereo_bands'
  | 'measure_masking'
  | 'separate_stems'
  | 'detect_key'
  | 'detect_chords'
  | 'transcribe_voice_sketch'
  | 'detect_transients'
  | 'detect_vocal_pitch'
  | 'correct_vocal_pitch'
  | 'create_pitch_lane'
  | 'create_transient_automation'
  | 'write_jsfx';

/** Every command the bridge's log can show: the bridge's own commands and the tools the server logs there */
export type LoggedCommand = CommandType | LoggedTool;

// --- Per-command param types ---

export type GetProjectInfoParams = Record<string, never>;

export type ListTracksParams = Record<string, never>;

export interface GetTrackPropertiesParams {
  trackIndex: number;
}

export interface SetTrackPropertyParams {
  trackIndex: number;
  property: 'volume' | 'pan' | 'mute' | 'solo' | 'recordArm' | 'phase' | 'input' | 'playOffsetMs';
  value: number;
}

export interface RemoveMcpMetersParams {
  trackIndices: number[]; // -1 = master
}

export interface AddFxParams {
  trackIndex: number;
  fxName: string;
  position?: number; // FX chain position, -1 for end (default)
}

export interface RemoveFxParams {
  trackIndex: number;
  fxIndex: number;
}

export interface GetFxParametersParams {
  trackIndex: number;
  fxIndex: number;
  namePattern?: string;
  changedOnly?: boolean;
  /** Only these parameters, as "3,17" */
  paramIndices?: string;
  /** Add the choices of stepped parameters, with the value each stands for */
  includeOptions?: boolean;
  offset?: number;
  limit?: number;
}

export interface AnalyzeFxParams {
  trackIndex: number;
  fxIndex: number;
}

/** One of paramIndex and paramName, and one of value and valueText */
export interface SetFxParameterParams {
  trackIndex: number;
  fxIndex: number;
  paramIndex?: number;
  /** The whole name, in any case and with any separators */
  paramName?: string;
  value?: number; // normalized 0.0–1.0
  /** A choice of a stepped parameter, by the text the plugin shows for it */
  valueText?: string;
}

export interface ReadTrackMetersParams {
  trackIndex: number;
}

export interface ReadTrackSpectrumParams {
  trackIndex: number;
  fftSize?: number; // default 4096
}

// --- Transport commands ---

export type PlayParams = Record<string, never>;

export type StopParams = Record<string, never>;

export type RecordParams = Record<string, never>;

export type GetTransportStateParams = Record<string, never>;

export interface SetCursorPositionParams {
  position: number; // seconds from project start
}

// --- Phase 1: Mix agent tool param types ---

export interface ListAvailableFxParams {
  category?: string; // optional filter: an FX browser category ("EQ", "Dynamics") or a format ("VST3", "JS")
}

export interface SearchFxParams {
  query: string; // fuzzy search term
}

export interface GetFxPresetListParams {
  trackIndex: number;
  fxIndex: number;
}

export interface SetFxPresetParams {
  trackIndex: number;
  fxIndex: number;
  presetName: string;
}

export interface SnapshotSaveParams {
  name: string;
  description?: string;
  includeFxParams?: boolean;   // default true — capture all FX parameter values
  maxParamsPerFx?: number;     // limit per plugin; default: all parameters
  trackIndices?: number[];     // scope the snapshot to these tracks (-1 = master)
  fullChunk?: boolean;         // exact track chunks (default true when scoped)
  stretchMarkers?: boolean;    // also keep the stretch markers of every audio item on the captured tracks
}

export interface SnapshotRestoreParams {
  name: string;
  restoreTrackMeta?: boolean;  // default false — do not rename/recolor tracks
  restoreSendLevels?: boolean; // default true — update existing send volumes
  restoreStretchMarkers?: boolean; // default true — put back saved stretch markers
}

export type SnapshotListParams = Record<string, never>;

export interface SnapshotDeleteParams {
  name: string;
}

export interface SnapshotEditParams {
  name: string;
  /** Rename to this; omitted keeps the name */
  newName?: string;
  /** Replace the description; omitted keeps it */
  description?: string;
}

export interface GetTrackRoutingParams {
  trackIndex: number;
}

// --- Phase 4: Custom JSFX analyzer param types ---

export interface ReadTrackLufsParams {
  trackIndex: number;
  /** The loudness the agent is working to (e.g. -14 for streaming). Not used by the bridge; logged for the status page. */
  targetLufs?: number;
  /** Restart the measurement (integrated LUFS, true peak, duration) */
  reset?: boolean;
}

export interface ReadTrackCorrelationParams {
  trackIndex: number;
}

export interface ReadTrackCrestParams {
  trackIndex: number;
}

// --- MIDI editing param types ---

export interface CreateMidiItemParams {
  trackIndex: number;
  startPosition: number; // seconds from project start
  endPosition: number;   // seconds from project start
}

export interface ListMidiItemsParams {
  trackIndex: number;
}

export interface GetMidiNotesParams {
  trackIndex: number;
  itemIndex: number;
  offset?: number; // skip first N notes (default 0)
  limit?: number;  // max notes to return (default all)
}

export interface AnalyzeMidiParams {
  trackIndex: number;
  itemIndex: number;
}

export interface InsertMidiNoteParams {
  trackIndex: number;
  itemIndex: number;
  pitch: number;         // 0-127 (60 = C4/Middle C)
  velocity: number;      // 1-127
  startPosition: number; // beats from item start
  duration: number;      // beats (1.0 = quarter note)
  channel?: number;      // 0-15, default 0
}

export interface InsertMidiNoteItem {
  pitch: number;         // 0-127
  velocity: number;      // 1-127
  startPosition: number; // beats from item start
  duration: number;      // beats (1.0 = quarter note)
  channel?: number;      // 0-15, default 0
}

export interface InsertMidiNotesParams {
  trackIndex: number;
  itemIndex: number;
  notes: InsertMidiNoteItem[];
}

export interface EditMidiNoteParams {
  trackIndex: number;
  itemIndex: number;
  noteIndex: number;
  pitch?: number;
  velocity?: number;
  startPosition?: number; // beats from item start
  duration?: number;      // beats
  channel?: number;
}

export interface EditMidiNoteItem {
  noteIndex: number;
  pitch?: number;
  velocity?: number;
  startPosition?: number; // beats from item start
  duration?: number;      // beats
  channel?: number;
}

export interface EditMidiNotesParams {
  trackIndex: number;
  itemIndex: number;
  edits: EditMidiNoteItem[];
}

export interface DeleteMidiNoteParams {
  trackIndex: number;
  itemIndex: number;
  noteIndex: number;
}

/** Which notes of an item a composition edit acts on; all when none is given. Nested values travel as JSON strings. */
export interface MidiNoteSelection {
  trackIndex: number;
  itemIndex: number;
  /** JSON array of note indexes */
  notes?: string;
  pitchMin?: number;
  pitchMax?: number;
  channel?: number;
}

export interface QuantizeMidiParams extends MidiNoteSelection {
  /** Grid in beats (0.25 = 16ths) */
  grid: number;
  strength?: number;
  swing?: number;
  window?: number;
  lengths?: 'keep' | 'quantize';
}

export interface TransformMidiParams extends MidiNoteSelection {
  transpose?: number;
  /** JSON object: { set?, scale?, add?, min?, max? } */
  velocity?: string;
  /** JSON object: { timingBeats?, velocity?, seed? } */
  humanize?: string;
  /** JSON object: { set?, scale?, legato? } */
  length?: string;
}

export interface ImportMidiFileParams {
  trackIndex: number;
  newTracks?: boolean;
  /** Seconds */
  position: number;
  lengthQN: number;
  name?: string;
  /** JSON array of { name, notes: [startQN, lengthQN, channel, pitch, velocity][], cc: [qn, channel, cc, value][] } */
  tracks: string;
}

/** Params of the internal `_midi_pitch_profile` command (not a CommandType: internal commands are not tools). */
export interface MidiPitchProfileParams {
  trackIndex: number;
  startTime?: number;
  endTime?: number;
}

/** Params of the internal `_chord_grid` command (detect_chords): the range's bars or beats, with MIDI profiles when `midi`. */
export interface ChordGridParams {
  trackIndex: number;
  itemIndex?: number;
  startTime?: number;
  endTime?: number;
  per: 'bar' | 'beat';
  midi: boolean;
}

export interface GetMidiCCParams {
  trackIndex: number;
  itemIndex: number;
  ccNumber?: number; // optional filter by CC number
}

export interface InsertMidiCCParams {
  trackIndex: number;
  itemIndex: number;
  ccNumber: number;      // 0-127
  value: number;         // 0-127
  position: number;      // beats from item start
  channel?: number;      // 0-15, default 0
}

export interface DeleteMidiCCParams {
  trackIndex: number;
  itemIndex: number;
  ccIndex: number;
}

export interface SetMidiItemPropertiesParams {
  trackIndex: number;
  itemIndex: number;
  position?: number; // seconds
  length?: number;   // seconds
  mute?: number;     // 0 or 1
  loopSource?: number; // 0 or 1
}

export interface GetMidiItemPropertiesParams {
  trackIndex: number;
  itemIndex: number;
}

// --- Media item editing param types ---

export interface ListMediaItemsParams {
  trackIndex: number;
}

export interface GetMediaItemPropertiesParams {
  trackIndex: number;
  itemIndex: number;
}

export interface SetMediaItemPropertiesParams {
  trackIndex: number;
  itemIndex: number;
  position?: number;  // seconds
  length?: number;    // seconds
  volume?: number;    // dB
  mute?: number;      // 0 or 1
  fadeInLength?: number;  // seconds
  fadeOutLength?: number; // seconds
  playRate?: number;      // 1.0 = normal
  takeVolume?: number;    // dB, the active take's own gain (item plays item volume + take volume)
  takePan?: number;       // -1..1, active take pan
  takePolarityInverted?: number; // 0 or 1, flip the active take's polarity
  pitch?: number;         // semitones (-48..48), active take
  preservePitch?: number; // 0 or 1, keep pitch when the play rate changes
  locked?: number;        // 0 or 1, lock the item against edits
  loopSource?: number;    // 0 or 1, loop the source to fill the item
}

export interface SetMediaItemsBatchItem {
  trackIndex: number;
  itemIndex: number;
  position?: number;      // seconds
  length?: number;        // seconds
  volume?: number;        // dB
  mute?: number;          // 0 or 1
  fadeInLength?: number;  // seconds
  fadeOutLength?: number; // seconds
  playRate?: number;      // 1.0 = normal
  takeVolume?: number;    // dB, the active take's own gain (item plays item volume + take volume)
  takePan?: number;       // -1..1, active take pan
  takePolarityInverted?: number; // 0 or 1, flip the active take's polarity
  pitch?: number;         // semitones (-48..48), active take
  preservePitch?: number; // 0 or 1, keep pitch when the play rate changes
  locked?: number;        // 0 or 1, lock the item against edits
  loopSource?: number;    // 0 or 1, loop the source to fill the item
}

export interface SetMediaItemsPropertiesParams {
  items: SetMediaItemsBatchItem[];
}

export interface SplitMediaItemParams {
  trackIndex: number;
  itemIndex: number;
  position: number; // seconds (absolute project position)
}

/** An item as the media tools address it */
export interface ItemRef {
  trackIndex: number;
  itemIndex: number;
}

export interface CopyMediaItemsParams {
  /** JSON-encoded ItemRef[] (the bridge decodes only the top level) */
  items: string;
  times?: number;       // 1-64, copies laid end to end
  position?: number;    // seconds; default: end of the last source item
  trackIndex?: number;  // destination track; default: each item's own track
  pooled?: boolean;     // MIDI copies share the source's pool
}

export interface InsertTimeParams {
  position: number;     // seconds
  length: number;       // seconds
  splitItems?: boolean; // default true: split items that span the position
}

export interface RemoveTimeParams {
  start: number;
  end: number;
}

export interface CopySectionParams {
  regionIndex?: number; // list_regions index; or start + end
  start?: number;
  end?: number;
  position: number;
  insert?: boolean;     // open time at position first
  envelopes?: boolean;  // default true
  /** JSON-encoded track index array; default every track */
  tracks?: string;
}

export type NormalizeMode = 'peak' | 'true_peak' | 'lufs_i' | 'rms' | 'lufs_m_max' | 'lufs_s_max';

export interface ProcessItemsParams {
  operation: 'normalize' | 'reverse' | 'glue';
  /** JSON-encoded ItemRef[] */
  items: string;
  mode?: NormalizeMode; // normalize only, default peak
  target?: number;      // dB, -70..0; default 0 for peak modes
}

export interface DeleteMediaItemParams {
  trackIndex: number;
  itemIndex: number;
}

export interface MoveMediaItemParams {
  trackIndex: number;
  itemIndex: number;
  newPosition?: number;    // seconds
  newTrackIndex?: number;  // move to different track
}

export interface TrimMediaItemParams {
  trackIndex: number;
  itemIndex: number;
  trimStart?: number; // seconds to trim from start (positive = trim in, negative = extend)
  trimEnd?: number;   // seconds to trim from end (positive = trim in, negative = extend)
}

export interface AddStretchMarkerParams {
  trackIndex: number;
  itemIndex: number;
  position: number;       // seconds within item
  sourcePosition?: number; // seconds in source audio
}

export interface GetStretchMarkersParams {
  trackIndex: number;
  itemIndex: number;
}

export interface DeleteStretchMarkerParams {
  trackIndex: number;
  itemIndex: number;
  markerIndex: number;
}

// --- Envelope param types ---

export interface CreateTrackEnvelopeParams {
  trackIndex: number;
  envelopeName?: string;    // Built-in: "Volume", "Pan", "Mute", "Width", "Trim Volume"
  fxIndex?: number;         // For FX parameter envelopes
  paramIndex?: number;      // For FX parameter envelopes (required if fxIndex provided)
  sendIndex?: number;       // A send's envelope (envelopeName Volume, Pan or Mute)
}

export interface SetEnvelopePropertiesParams {
  trackIndex: number;
  envelopeIndex: number;
  active?: boolean;
  visible?: boolean;
  armed?: boolean;
}

export interface ClearEnvelopeParams {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex?: number; // the points inside this automation item instead of the envelope
}

export interface RemoveEnvelopePointsParams {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex?: number;
  timeStart: number;  // seconds (inclusive)
  timeEnd: number;    // seconds (exclusive)
}

/** value is the raw envelope value; db (volume envelopes only) replaces it */
export interface InsertEnvelopePointItem {
  time: number;       // seconds
  value?: number;
  db?: number;
  shape?: number;     // 0=linear, 1=square, 2=slow, 3=fast start, 4=fast end, 5=bezier
  tension?: number;   // -1.0 to 1.0
}

export interface InsertEnvelopePointsParams {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex?: number;
  points: string;     // JSON array of InsertEnvelopePointItem
}

/** Fields left out keep the point's current value */
export interface EditEnvelopePointItem {
  index: number;
  time?: number;
  value?: number;
  db?: number;
  shape?: number;
  tension?: number;
}

export interface EditEnvelopePointsParams {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex?: number;
  points: string;     // JSON array of EditEnvelopePointItem
}

export interface AutomationItemFields {
  position?: number;     // seconds
  length?: number;       // seconds
  startOffset?: number;  // seconds into the pool's points
  playRate?: number;
  baseline?: number;     // 0..1 (0.5 = unchanged)
  amplitude?: number;    // -1..1 (1 = unchanged)
  loop?: boolean;
  name?: string;         // the pool's name, shared by every instance
}

export interface InsertAutomationItemParams extends AutomationItemFields {
  trackIndex: number;
  envelopeIndex: number;
  position: number;
  length: number;
  poolId?: number;            // an existing pool: a pooled instance with the same points
  points?: string;            // new pool only: JSON array of InsertEnvelopePointItem, time from the item start
  captureEnvelope?: boolean;  // move the underlying points in range into the new item
}

export interface SetAutomationItemParams extends AutomationItemFields {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex: number;
}

export interface DeleteAutomationItemParams {
  trackIndex: number;
  envelopeIndex: number;
  automationItemIndex: number;
  preservePoints?: boolean;   // keep the item's points on the underlying envelope
}

// --- Composite batch tool param types ---

export interface SetMultipleTrackPropertiesItem {
  trackIndex: number;
  volume?: number;    // dB
  pan?: number;       // -1.0 to 1.0
  mute?: number;      // 0 or 1
  solo?: number;      // 0 or 1
  recordArm?: number; // 0 or 1
  phase?: number;     // 0 or 1
  input?: number;     // REAPER input index, -1 = no input
}

export interface SetMultipleTrackPropertiesParams {
  tracks: SetMultipleTrackPropertiesItem[];
}

export interface SetupFxChainPluginParameter {
  index: number;  // parameter index
  value: number;  // normalized 0.0–1.0
}

export interface SetupFxChainPlugin {
  fxName: string;
  enabled?: number;   // 1 = enabled (default), 0 = disabled (bypassed)
  parameters?: SetupFxChainPluginParameter[];
}

export interface SetupFxChainParams {
  trackIndex: number;
  plugins: SetupFxChainPlugin[];
}

/** As SetFxParameterParams */
export interface SetMultipleFxParametersItem {
  trackIndex: number;
  fxIndex: number;
  paramIndex?: number;
  paramName?: string;
  value?: number;  // normalized 0.0–1.0
  valueText?: string;
}

export interface SetMultipleFxParametersParams {
  updates: SetMultipleFxParametersItem[];
}

// --- Live MIDI output param types ---

export interface SendMidiCCParams {
  trackIndex: number;
  cc: number;       // 0-127
  value: number;    // 0-127
  channel?: number; // 0-15, default 0
}

export interface SendMidiPCParams {
  trackIndex: number;
  program: number;    // 0-127
  channel?: number;   // 0-15, default 0
  bankMsb?: number;   // 0-127, optional (CC0 bank select MSB)
  bankLsb?: number;   // 0-127, optional (CC32 bank select LSB)
}

export interface SendMidiNoteParams {
  trackIndex: number;
  pitch: number;       // 0-127
  velocity: number;    // 1-127
  channel?: number;    // 0-15, default 0
  durationMs?: number; // integer ≥ 1, optional — if provided, schedules note-off
}

// --- Semantic audio analysis param types ---

export interface RenderTrackToWavParams {
  trackIndex: number;
  startTime: number;   // seconds from project start
  endTime: number;     // seconds from project start
  commandId: string;   // used to generate a unique temp filename
  fresh?: boolean;     // skip the bridge's render cache and render again
  restoreFocus?: boolean; // false: leave focus where REAPER's render window put it (default: hand it back, macOS)
}

/** Several tracks in one render pass; -1 = master. Tracks that feed each other are rendered separately. */
export interface RenderTracksToWavParams {
  trackIndices: number[];
  startTime: number;
  endTime: number;
  commandId: string;
  fresh?: boolean;
  restoreFocus?: boolean;
}

// =============================================================================
// Plan executor (run_plan)
// =============================================================================

/**
 * A track target: 0-based index, exact track name, "{GUID}", or a "$ref"
 * bound by an earlier add_track op. A digit string matches a name first,
 * then falls back to the index.
 */
export type PlanTrackRef = number | string;

/** An FX target: index on the op's track, unique name substring, or a "$ref" bound by add_fx. */
export type PlanFxRef = number | string;

export interface PlanParamValue {
  index: number;
  value: number;
}

export type PlanOp =
  | { op: 'add_track'; name?: string; index?: number; as?: string }
  | {
      op: 'set_track';
      track: PlanTrackRef;
      volume?: number;   // dB
      pan?: number;
      mute?: number;
      solo?: number;
      recordArm?: number;
      phase?: number;
      input?: number;
      name?: string;
    }
  | {
      op: 'add_fx';
      track: PlanTrackRef;
      fxName: string;
      position?: number;
      enabled?: number;
      params?: PlanParamValue[];
      as?: string;
    }
  | { op: 'set_fx_params'; track?: PlanTrackRef; fx: PlanFxRef; params: PlanParamValue[] }
  | { op: 'add_send'; from: PlanTrackRef; to: PlanTrackRef; volume?: number; pan?: number; mute?: number }
  | { op: 'graft_fxchain'; track: PlanTrackRef; from?: PlanTrackRef; fromChunk?: string }
  | { op: 'select_tracks'; tracks: PlanTrackRef[]; mode?: SelectionMode }
  | { op: 'run_action'; action: ActionRef; section?: ActionSection; allowDialog?: boolean }
  | { op: 'copy_items'; items: ItemRef[]; times?: number; position?: number; trackIndex?: number; pooled?: boolean }
  | { op: 'insert_time'; position: number; length: number; splitItems?: boolean }
  | { op: 'remove_time'; start: number; end: number };

export interface RunPlanParams {
  /** JSON-encoded PlanOp[] — sent as a string because the bridge's flat parser cannot read nested arrays; mcp_plan_lib.lua decodes it. */
  ops: string;
  dryRun?: boolean;
  idempotencyKey?: string;
  snapshotBefore?: string;
  label?: string;
}

// =============================================================================
// Actions proxy + selection setters
// =============================================================================

/** Sections with a command entry point: main window, MIDI editor, MIDI event list. */
export type ActionSection = 'main' | 'midi_editor' | 'midi_event_list';

/** Command id, named id ("_SWS_…", "_aee8…" — stable across sessions), or exact action name. */
export type ActionRef = number | string;

export type SelectionMode = 'replace' | 'add';

export interface SearchActionsParams {
  query: string;
  section?: ActionSection;
  limit?: number;
}

export interface GetActionParams {
  action: ActionRef;
  section?: ActionSection;
}

export interface RunActionParams {
  action: ActionRef;
  section?: ActionSection;
  /** Allow actions whose name ends in "..." (they open a modal dialog). */
  allowDialog?: boolean;
}

export interface SetSelectedTracksParams {
  /** JSON-encoded PlanTrackRef[] (the bridge's flat parser cannot read nested arrays). */
  tracks: string;
  mode?: SelectionMode;
}

export interface SetSelectedItemsParams {
  /** JSON-encoded { trackIndex, itemIndex }[]. */
  items: string;
  mode?: SelectionMode;
}

// Recording setup, fixed lanes and comping (logic in reaper/mcp_recording_lib.lua).

/** A track's record input: an audio channel (1-based, stereo = that channel and the next), a MIDI device or none */
export type RecordInput =
  | { kind: 'audio'; channel: number; stereo?: boolean }
  | { kind: 'midi'; device?: number | 'all' | 'vkb'; channel?: number }
  | { kind: 'none' };

export interface GetRecordSetupParams {
  /** List every track, not only the armed ones. */
  all?: boolean;
}

export interface TrackRecordUpdate {
  track: PlanTrackRef;
  arm?: boolean;
  input?: RecordInput;
  monitor?: 'off' | 'on' | 'auto';
  mode?: string;
  monitorItems?: boolean;
}

export interface SetTrackRecordParams {
  /** JSON-encoded TrackRecordUpdate[]. */
  tracks: string;
}

export interface SetRecordModeParams {
  mode?: 'normal' | 'time_selection' | 'selected_items';
  punchStart?: number;
  punchEnd?: number;
  recordPath?: string;
}

export interface GetTrackLanesParams {
  track: PlanTrackRef;
}

export interface SetTrackLanesParams {
  track: PlanTrackRef;
  fixedLanes?: boolean;
  laneCount?: number;
  /** JSON-encoded { lane, name }[]. */
  names?: string;
  /** JSON-encoded lane number (plays alone) or lane array (layered). */
  play?: string;
}

export interface CompLanesParams {
  track: PlanTrackRef;
  /** JSON-encoded { start, end, lane }[] (seconds). */
  ranges: string;
  crossfadeMs?: number;
  name?: string;
}

// Track structure + routing setters. Track refs: index (-1 = master), exact name, "{GUID}" or "master".

export interface AddTrackParams {
  name?: string;
  index?: number;
}

export interface DeleteTrackParams {
  track: PlanTrackRef;
}

export interface MoveTrackParams {
  track: PlanTrackRef;
  toIndex: number;
}

export interface SetTrackFolderParams {
  track: PlanTrackRef;
  mode?: 'folder' | 'normal' | 'last';
  depth?: number;
  /** 0 = open, 1 = small, 2 = collapsed */
  collapsed?: number;
}

export interface SetTrackInfoParams {
  track: PlanTrackRef;
  name?: string;
  /** "#RRGGBB" or "none" */
  color?: string;
  channels?: number;
  masterSend?: boolean;
}

export type TrackGroupRole =
  | 'volume_lead' | 'volume_follow' | 'vca_lead' | 'vca_follow'
  | 'pan_lead' | 'pan_follow' | 'mute_lead' | 'mute_follow'
  | 'solo_lead' | 'solo_follow' | 'recarm_lead' | 'recarm_follow'
  | 'polarity_lead' | 'polarity_follow' | 'automode_lead' | 'automode_follow';

export interface SetTrackGroupParams {
  track: PlanTrackRef;
  /** 1-64 */
  group: number;
  /** JSON-encoded TrackGroupRole[]. */
  roles: string;
  enable?: boolean;
}

export type SendMode = 'post-fader' | 'pre-fx' | 'post-fx';
export type SendCategory = 'send' | 'receive' | 'hardware';

interface SendLevel {
  /** dB */
  volume?: number;
  pan?: number;
  mute?: boolean;
  mode?: SendMode;
}

export interface AddSendParams extends SendLevel {
  from: PlanTrackRef;
  to: PlanTrackRef;
  /** First channel of a stereo pair, 1-based (3 = 3/4). */
  srcChannel?: number;
  destChannel?: number;
}

export interface AddHardwareOutputParams extends SendLevel {
  track: PlanTrackRef;
  outputChannel?: number;
  mono?: boolean;
}

export interface SetSendParams extends SendLevel {
  track: PlanTrackRef;
  category?: SendCategory;
  index: number;
  srcChannel?: number;
  destChannel?: number;
  outputChannel?: number;
  mono?: boolean;
}

export interface RemoveSendParams {
  track: PlanTrackRef;
  category?: SendCategory;
  index: number;
}
// =============================================================================
// Project ops, tempo map and marker editing
// =============================================================================

export interface SaveProjectParams {
  /** Absolute .rpp path to write a copy to; the open project keeps its own path. Without it, a never-saved project is refused (no Save As dialog is ever opened). */
  path?: string;
  /** Replace an existing file at `path`. */
  overwrite?: boolean;
}

export type RenderFormat = 'wav' | 'aiff' | 'flac' | 'mp3' | 'ogg' | 'opus';
export type RenderBounds = 'custom' | 'project' | 'time_selection' | 'all_regions' | 'selected_items' | 'selected_regions';

export interface SetRenderSettingsParams {
  outputDirectory?: string;
  filePattern?: string;
  format?: RenderFormat;
  /** Second file written by the same render; 'none' disables it. */
  secondaryFormat?: RenderFormat | 'none';
  bounds?: RenderBounds;
  /** Seconds; used when bounds is "custom". */
  startTime?: number;
  endTime?: number;
  /** 0 = project sample rate. */
  sampleRate?: number;
  channels?: number;
  source?: RenderSource;
  /** JSON string of RegionMatrixRow[] (the bridge decodes nested params itself). */
  regionMatrix?: string;
  bitDepth?: '16' | '24' | '32' | '32f';
  mp3Bitrate?: number;
  dither?: boolean;
  noiseShaping?: boolean;
  normalize?: 'off' | RenderNormalize;
  /** dB (LUFS for lufs_*). */
  normalizeTarget?: number;
  normalizeOnlyTooLoud?: boolean;
  limit?: boolean;
  /** dB. */
  limitCeiling?: number;
  limitTruePeak?: boolean;
  /** JSON string of { title?, artist?, album?, genre?, year?, isrc?, comment?, description? }. */
  metadata?: string;
  /** JSON string of { "SCHEME:FIELD": value }. */
  metadataRaw?: string;
  embedMetadata?: boolean;
}

export type RenderSource = 'master' | 'stems' | 'master_and_stems' | 'selected_via_master' | 'region_matrix' | 'selected_items' | 'selected_items_via_master';
export type RenderNormalize = 'lufs_i' | 'rms' | 'peak' | 'true_peak' | 'lufs_m_max' | 'lufs_s_max';
export interface RegionMatrixRow { regionIndex: number; tracks: Array<number | string> }

export interface RenderProjectParams {
  /** Delete existing target files first (otherwise refused: REAPER would prompt). */
  overwrite?: boolean;
  /** JSON string of track refs selected for a stems render only. */
  tracks?: string;
  /** Measure each file written (default true). */
  analyze?: boolean;
}

export interface RenderVersion { name: string; mute?: Array<number | string>; filePattern?: string }

export interface RenderVersionsParams {
  /** JSON string of RenderVersion[]. */
  versions: string;
  overwrite?: boolean;
  analyze?: boolean;
}

export interface SetProjectSettingsParams {
  sampleRate?: number;
  useProjectSampleRate?: boolean;
  title?: string;
  author?: string;
  notes?: string;
  repeat?: boolean;
  /** Global REAPER option, not stored in the project. */
  metronome?: boolean;
}

export interface AddTempoMarkerParams {
  position: number;
  bpm: number;
  timeSigNumerator?: number;
  timeSigDenominator?: number;
  linear?: boolean;
}

export interface EditTempoMarkerParams {
  index: number;
  position?: number;
  bpm?: number;
  timeSigNumerator?: number;
  timeSigDenominator?: number;
  linear?: boolean;
}

export interface DeleteTempoMarkerParams {
  index: number;
}

export interface SetProjectTempoParams {
  bpm: number;
}

export interface EditMarkerParams {
  markerIndex: number;
  name?: string;
  position?: number;
  color?: number;
}

export interface EditRegionParams {
  regionIndex: number;
  name?: string;
  start?: number;
  end?: number;
  color?: number;
}

// =============================================================================
// Items, takes, take FX and FX housekeeping
// =============================================================================

export interface InsertAudioFileParams {
  trackIndex: number;
  /** Absolute path of an audio file REAPER can read. */
  filePath: string;
  /** Seconds; defaults to the edit cursor. */
  position?: number;
}

export interface InsertStemTracksParams {
  /** Stems as a JSON string of [{name, path}] (nested params travel as JSON). */
  files: string;
  /** Seconds; where each stem item starts (default 0). */
  position?: number;
  /** Insert the folder after this track index (-1 = at the top; default: at the end). */
  afterTrack?: number;
  /** Name of the folder track holding the stems (default "Stems"). */
  folderName?: string;
}

export interface ItemRefParams {
  trackIndex: number;
  itemIndex: number;
}

export interface SetActiveTakeParams extends ItemRefParams {
  takeIndex: number;
}

export interface TakeRefParams extends ItemRefParams {
  /** Defaults to the active take. */
  takeIndex?: number;
}

export interface GetTakeFxParams extends TakeRefParams {
  /** When given, the result also lists that FX's parameters. */
  fxIndex?: number;
  offset?: number;
  limit?: number;
}

export interface AddTakeFxParams extends TakeRefParams {
  fxName: string;
}

export interface RemoveTakeFxParams extends TakeRefParams {
  fxIndex: number;
}

export interface SetTakeFxParameterParams extends TakeRefParams {
  fxIndex: number;
  paramIndex: number;
  value: number;
}

export interface SetItemColorParams extends ItemRefParams {
  /** "#RRGGBB", or "none" for the default color. */
  color: string;
}

/** Fade shape: 0 linear, 1 fast start, 2 fast end, 3 fast start steep, 4 fast end steep, 5 slow start/end, 6 slow start/end steep. */
export type FadeShape = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface SetItemFadesParams extends ItemRefParams {
  fadeInLength?: number;
  fadeOutLength?: number;
  fadeInShape?: FadeShape;
  fadeOutShape?: FadeShape;
  /** -1..1 */
  fadeInCurve?: number;
  /** -1..1 */
  fadeOutCurve?: number;
}

export interface TransferFxParams {
  trackIndex: number;
  fxIndex: number;
  /** Defaults to the same track. */
  toTrackIndex?: number;
  /** Defaults to the end of the target chain. */
  toIndex?: number;
}

export interface RenameFxParams {
  trackIndex: number;
  fxIndex: number;
  /** "" restores the plugin's own name. */
  name: string;
}

export interface SaveFxChainParams {
  trackIndex: number;
  /** Name under <resource>/FXChains/ (subfolders allowed, no "..", no absolute path). */
  name: string;
  overwrite?: boolean;
}

export interface LoadFxChainParams {
  trackIndex: number;
  /** Name under <resource>/FXChains/, or an absolute path to a .RfxChain file. */
  name: string;
  mode?: 'append' | 'replace';
}

export interface SaveTrackTemplateParams {
  trackIndex: number;
  /** Name under <resource>/TrackTemplates/ (subfolders allowed, no "..", no absolute path). */
  name: string;
  includeItems?: boolean;
  overwrite?: boolean;
}

export interface InsertTrackTemplateParams {
  /** Name under <resource>/TrackTemplates/, or an absolute path to a .RTrackTemplate file. */
  name: string;
  /** 0-based insert position; defaults to the end. */
  index?: number;
}

// --- Mixing depth -----------------------------------------------------------
// Nested values travel as JSON strings: the bridge decodes only the top level.

export type AutomationMode = 'trim' | 'read' | 'touch' | 'write' | 'latch' | 'latch_preview';

export interface SetAutomationModeParams {
  /** JSON array of track refs (index, name, "{GUID}", "master") */
  tracks?: string;
  mode?: AutomationMode;
  globalOverride?: AutomationMode | 'none' | 'bypass';
}

export interface FxParamRef {
  trackIndex: number;
  fxIndex: number;
  paramIndex?: number;
}

export interface SetFxParamModulationParams extends FxParamRef {
  paramIndex: number;
  /** false turns all modulation of the parameter off */
  enabled?: boolean;
  /** 0..1 of the parameter's range, the value the modulation moves around; the current value when modulation is turned on without one */
  baseline?: number;
  /** JSON: { enabled?, shape?, speed?, strength?, phase?, tempoSync?, direction? } */
  lfo?: string;
  /** JSON: { enabled?, attackMs?, releaseMs?, minDb?, maxDb?, strength?, channel?, direction? } */
  audio?: string;
  /** JSON: { enabled?, fxIndex, paramIndex, scale?, offset? } */
  link?: string;
}

export interface SetFxPinsParams {
  trackIndex: number;
  fxIndex: number;
  /** JSON: channel lists by pin ([[1],[2]]) or [{ pin, channels }] */
  inputs?: string;
  outputs?: string;
  trackChannels?: number;
}

export interface AddMonitoringFxParams {
  fxName: string;
  /** JSON: [{ paramIndex, value 0..1 }] */
  params?: string;
}

export interface SetMonitoringFxParams {
  fxIndex: number;
  enabled?: boolean;
  offline?: boolean;
  params?: string;
}

export interface FreezeTracksParams {
  /** JSON array of track refs */
  tracks: string;
  mode?: 'stereo' | 'mono' | 'multichannel';
}

export interface ApplyFxToItemsParams {
  /** JSON: [{ trackIndex, itemIndex }] */
  items: string;
  mode?: 'stereo' | 'mono' | 'multichannel';
}

export interface AddStretchMarkersParams {
  trackIndex: number;
  itemIndex: number;
  /** JSON: [{ position (s from the item start), sourcePosition? }] */
  markers: string;
}

export interface EditStretchMarkersParams {
  trackIndex: number;
  itemIndex: number;
  /** JSON: [{ index, position? (s from the item start), sourcePosition?, slope? (-1..1) }] */
  edits: string;
}

export interface AlignAudioToGuideParams {
  trackIndex: number;
  itemIndex: number;
  /** JSON: [{ src (s in the item's source file), to (project time it should land on), extra? }] */
  pairs: string;
  /** 0..1, how far each hit moves toward the guide's */
  strength?: number;
  dryRun?: boolean;
  /** The guide item, echoed back for the status page */
  guideTrackIndex?: number;
  guideItemIndex?: number;
}

export interface QuantizeAudioParams {
  trackIndex: number;
  itemIndex: number;
  /** JSON: hit times in seconds of the item's source file */
  hits: string;
  /** Grid in quarter notes */
  grid: number;
  strength?: number;
  swing?: number;
  window?: number;
}

export interface GetFxStateParams {
  trackIndex: number;
  fxIndex: number;
  /** File in the bridge folder (`fxstate_<id>.out`) the bridge writes: line 1 base64 header, line 2 base64 state */
  outFile: string;
}

export interface SetFxStateParams {
  trackIndex: number;
  fxIndex: number;
  /** File in the bridge folder (`fxstate_<id>.in`) holding the same two lines */
  inFile: string;
  /** Refuse unless the FX's name contains this (guards a wrong index) */
  expectName?: string;
}

export interface ExtensionCallParams {
  /** Extension name (its manifest `name`) */
  extension: string;
  /** A command its handlers.lua returns */
  command: string;
  /** JSON object for the command */
  paramsJson?: string;
}
