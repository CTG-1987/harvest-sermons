# Transcript + song pilot (Hopkins Community Church; transcripts 2024–2026, Planning Center songs 2020–2026): how to revert

The pilot adds sermon transcripts, detected song titles, a "Search full transcripts" checkbox,
and "View transcript" expanders for Hopkins Community Church entries dated 2024-01-01 to 2026-12-31.
It is controlled by one flag and kept in separate files. `sermon_index.json` was not modified.

## Fastest revert (keeps the pilot data on disk, removes it from the site)
1. Set `/workspace/harvest-sermons/enrichment/pilot_config.json` to `{"enable_transcript_pilot": false}`.
2. Rebuild: `cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py`
   With the flag off, the generated HTML is byte-identical to the pre-pilot build (apart from the "Page built" time).
3. Copy it to the site and remove the pilot data file:
   `cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html && rm -rf /workspace/harvest-sermons-site/transcripts-hopkins.json /workspace/harvest-sermons-site/transcripts`
4. Commit and push the site repo:
   `cd /workspace/harvest-sermons-site && git add -A && git commit -m "Revert transcript pilot" && git push origin main`

The Monday routine reruns `scripts/build_html.py`, so it respects the flag automatically. While the flag is on,
each rebuild also refreshes `transcripts-hopkins.json` in the site repo.

## Files involved
- `enrichment/pilot_config.json`: feature flag.
- `enrichment/hopkins_transcripts_2024_2026.json`: pilot data, keyed by YouTube video id (transcripts, sermon start/end, songs).
- `enrichment/raw_captions/*.json`, `enrichment/caption_status.json`: cached captions and fetch status.
- `scripts/pilot_process.py`: builds the pilot data from cached captions (no network).
- `scripts/pilot_songs.py`: song catalog used only for matching.
- `scripts/pilot_fetch_captions.py`: resumable caption fetcher (contacts YouTube; run only when wanted).
- `scripts/build_html.py`: reads the flag; `scripts/build_html.py` backup before the pilot is `enrichment/tmp/build_html.orig.py`.
- Site repo: `transcripts-hopkins.json` (published pilot data).

## Full removal
Do the fast revert, then optionally delete the files listed above and restore
`enrichment/tmp/build_html.orig.py` to `scripts/build_html.py`. Alternatively revert the pilot commit in the site repo with `git revert <commit>`.

---

## Planning Center songs (added Dec 2026): how to remove them

Hopkins song lists now come from Hopkins Community Church's Planning Center Services (read only; song TITLES only, no lyrics),
for every Hopkins service in the archive back to 2020. They REPLACE the lyric-guessed songs from the transcript pilot.
Transcripts are unchanged. `sermon_index.json` is not modified.

### Remove only the Planning Center songs (go back to the lyric-guessed songs on the 2024–2026 pilot rows)
1. Set `"use_planning_center_songs": false` in `/workspace/harvest-sermons/enrichment/pilot_config.json` (or delete that key).
2. Rebuild and publish:
   `cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html`
   then `cd /workspace/harvest-sermons-site && git add -A && git commit -m "Remove Planning Center songs" && git push origin main`.
   (Songs from the old pilot data `hopkins_transcripts_2024_2026.json` come back for 2024–2026 only; with the main pilot flag off too, all songs disappear.)
3. Or revert the whole change with `git revert <commit>` in the site repo (the commit that added the Planning Center songs).

### Files involved
- `enrichment/pco_songs_2020.tsv` … `pco_songs_2026.tsv`: raw Planning Center exports (date, service type, plan title, position, song title).
- `enrichment/raw_2025_2024.txt`, `raw_2023_2020.txt`: staging files (plan ids).
- `scripts/pco_songs_merge.py`: builds `enrichment/hopkins_pco_songs.json` (keyed by service date with plan titles/ids; also video id → songs). No network access.
- `enrichment/hopkins_pco_songs.json`: the Planning Center data, plus lists of unmatched plans and archive rows with no plan.
- `scripts/build_html.py`: reads `use_planning_center_songs`; backup of the version before this change: `enrichment/tmp/build_html.pre_pco.py`.
- Backups before this change are in `enrichment/tmp/` (`*.pre_pco.*`: pilot_config, site index.html, transcripts-hopkins.json, both revert docs).

### Refreshing
The Monday routine reruns `scripts/build_html.py`, which uses the existing `hopkins_pco_songs.json`. New services need new Planning Center exports in the
`pco_songs_*.tsv` format, then `venv/bin/python scripts/pco_songs_merge.py`, then a rebuild.


---

## All-church transcripts (added Dec 2026): pipeline, flags, how to remove

Every church's YouTube sermons can now be transcribed. Hopkins keeps its Planning Center song lists; no other church gets song detection.
Transcripts of churches other than Hopkins (and Hopkins before 2024) are the WHOLE recording (sermon start/end are not guessed);
Hopkins 2024–2026 keep the validated sermon-only boundaries from `scripts/pilot_process.py`. `sermon_index.json` is only ever read.

### Flags (enrichment/pilot_config.json)
- `enable_transcript_pilot`: master switch for all of the above (false = page built exactly as before the pilot).
- `use_planning_center_songs`: Hopkins songs come from Planning Center (`enrichment/hopkins_pco_songs.json`).
- `enable_all_church_transcripts`: new. true = transcripts of every church, split into one file per church and year under `transcripts/` (engine "shards")
  (`transcripts/<church-slug>-<year>.json` in the site repo), fetched by the page only when "Search full transcripts" is checked or a
  "View transcript" box is opened. false = the old single `transcripts-hopkins.json` (Hopkins 2024–2026 only).

### Remove only the all-church layout (back to Hopkins 2024–2026 transcripts in transcripts-hopkins.json)
1. Set `"enable_all_church_transcripts": false` in pilot_config.json.
2. `cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html`
   (the build rewrites `transcripts-hopkins.json` and deletes the `transcripts/` folder in the site repo and the data folder).
3. `cd /workspace/harvest-sermons-site && git add -A && git commit -m "Back to Hopkins-only transcripts" && git push origin main`.
   The cached captions and processed records stay on disk, so turning the flag on again needs no new fetching.
   To remove everything, also set `enable_transcript_pilot` to false as in "Fastest revert" above and delete `transcripts/` from the site repo.

### Data and scripts
- `enrichment/raw_captions/<vid>.json`: cached YouTube captions (all churches). `enrichment/caption_status.json`: per video state ok / none / error with timestamps and tries.
- `enrichment/transcripts_processed/<vid>.json`: processed records for everything except Hopkins 2024–2026 (whole recording, no songs).
- `enrichment/hopkins_transcripts_2024_2026.json`: Hopkins 2024–2026 (sermon boundaries). Its lyric-guessed songs are never shown (Planning Center lists replace them).
- `enrichment/transcripts_state.json`: last block time, last published fingerprint. `enrichment/transcripts_run_last.json`: last run summary.
- `scripts/transcripts_lib.py` (eligibility rules, retry rules), `transcripts_fetch.py`, `transcripts_process.py`, `transcripts_run.py` (one command per use case).
- Eligible for transcription: published YouTube videos of type sermon/service or special service, 4 minutes or longer.
  Skipped: short clips, podcast copies, upcoming placeholders, memorial/funeral services, concerts, weddings, "other upload"/unclassified.

### Commands
- Monday (after the sermon collection): `cd /workspace/harvest-sermons && venv/bin/python scripts/transcripts_run.py --mode weekly`
- Daily Hopkins backfill: `venv/bin/python scripts/transcripts_run.py --mode backfill --church "Hopkins Community Church" --limit 15`
- Progress only (no network): `venv/bin/python scripts/transcripts_run.py --mode status` (prints `HOPKINS_BACKLOG_COMPLETE=true|false`).
- Rebuild/publish what is already fetched: `--mode publish`.

---

## Pagefind transcript search (added Dec 2026): flag, files, how to remove

With `"transcript_search_engine": "pagefind"` (needs `enable_all_church_transcripts` true), "Search full transcripts" no longer downloads transcript files.
It asks a static [Pagefind](https://pagefind.app) index (`pagefind/` in the site repo) which videos contain each typed word, so only small index chunks
(plus one ~2 KB passage per result shown, for the highlighted snippet) are downloaded. "View transcript" downloads just that one sermon:
`transcripts/v/<videoId>.json`. Checkbox off is unchanged (titles/metadata + Planning Center song titles).

### Switch back to the shard files (or remove)
- Back to per-church/year shard files: set `"transcript_search_engine": "shards"` (or delete the key) in pilot_config.json, then run
  `cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html`
  and commit/push the site repo (`git add -A`). The build deletes `pagefind/` and `transcripts/v/` and writes `transcripts/<church>-<year>.json` again.
- Back to Hopkins-only transcripts: also set `enable_all_church_transcripts` false (see the section above).
- If the Pagefind index cannot be built (package missing/error), build_html.py prints a warning and falls back to the shard files by itself.

### How the index stays current
- `scripts/build_html.py` does everything: when the set of transcripts changed it re-indexes (fingerprint in `enrichment/pagefind_index/build.fp`; about a second per
  100 transcripts), writes `transcripts/v/<id>.json` (only files whose content changed), copies the index to `<site>/pagefind/`, and removes stale files.
  Unchanged transcripts mean no work and no new git changes. It always uses `venv/bin/python` for indexing, even when started with another Python.
- `scripts/transcripts_run.py` (weekly / backfill / publish) runs build_html.py and commits with `git add -A`, so `pagefind/` and `transcripts/v/` are included.
  It also republishes when the site's `pagefind/build.fp` differs from the cached index.
- If another routine runs build_html.py and copies only index.html to the site, the next transcripts_run publishes the matching `pagefind/` and `transcripts/v/`
  files. To avoid a gap, that routine should `git add -A` in the site repo (or run `scripts/transcripts_run.py --mode publish`).
  Until the files are pushed the page still works: the checkbox shows "Transcript search is unavailable right now" and results are titles/metadata only.

### Files and install
- `scripts/pagefind_index.py` (builds the index from passages of ~900 words; one tiny temporary HTML file per passage, indexed by the Pagefind CLI), `enrichment/pagefind_index/` (cached index).
- Pagefind is installed in the project venv (`venv/bin/pip install 'pagefind[extended]'`; versions in `scripts/requirements-transcripts.txt`).
- Matching: a typed word matches whole words (stemmed) and word starts ("teach" finds "teaching"); there is no fuzzy matching. Every typed word must be found in the title/metadata/songs or in the transcript.
- Site size: about 1.2 MB of index per 31 transcripts plus 1 transcript file each (30 KB); expect roughly 350 MB for ~5,500 transcripts (GitHub Pages limit 1 GB).

---

## Transcript throttling, daily cap, cooldown backoff, throughput log, size guard (added Dec 14 2026): how to undo

What changed (the data files and sermon_index.json are untouched):
- **Captions only, no speech-to-text.** Manual English captions first, then auto-generated English ones (youtube-transcript-api). No audio is downloaded; no STT fallback exists.
- **Pacing** (scripts/transcripts_fetch.py): random 25-75 s between videos (hard floor 20 s), a random 2-4 min pause after every 4-6 videos, one request at a time,
  no wait after the last video. First block of a run: wait 10 min and go on; second block in a row: stop.
- **Daily cap** (scripts/transcripts_run.py): at most transcript_daily_cap (20) video attempts per America/Detroit calendar day, all modes together.
  New uploads (last 10 days, all churches) are served first; the historical backfill only gets what is left (and leaves room for waiting new uploads).
  New mode: `--mode daily --church "Hopkins Community Church"` = new uploads first, then history with the leftover cap.
- **Network priority** (transcript_network_policy): "harvest" = history daily (max 20/day); every other / future ARC network ("default") = new uploads always, history "slow" (max 3/day);
  set "historical": "off" to turn history off for a network. No churches were added.
- **Cooldown backoff**: after 2 blocks in a row no fetching for 6 h; a new block within 72 h escalates to 12 h, then 24 h. --ignore-block-cooldown is now ignored.
- **No personal sessions**: no cookies, Google login, OAuth, proxies. audit_sources() + assert_anonymous() in transcripts_fetch.py run at the start and end of every fetch and abort if any appear.
- **Throughput log**: enrichment/transcripts_throughput.json (one record per fetching run + per-day totals). `--mode throughput` prints the last 14 days; `--mode status` shows TODAY=x/cap, COOLDOWN and SITE_SIZE_GUARD.
  The two Dec 13/14 records are marked source=reconstructed_from_logs.
- **Size guard**: published site folder (without .git) above transcript_site_max_mb (800) => no fetching, no new publishing, flagged (SITE_SIZE_GUARD=TRIPPED). .git above transcript_git_warn_mb (700) is flagged only.
- **Publishing**: one commit + one push per run; daily/backfill runs push at most once per transcript_publish_min_interval_h (20 h); weekly always publishes.
  The change fingerprint now covers only the feature flags of pilot_config.json (not the tuning keys), so tuning never triggers a rebuild.
- Direct runs of scripts/transcripts_fetch.py and scripts/pilot_fetch_captions.py now refuse (they would bypass the cap, cooldown and log); use scripts/transcripts_run.py.

New keys in enrichment/pilot_config.json (all optional; defaults in scripts/transcripts_lib.py TX_DEFAULTS): transcript_daily_cap, transcript_pace_s, transcript_long_pause_every,
transcript_long_pause_s, transcript_block_backoff_s, transcript_block_cooldown_hours, transcript_block_level_window_h, transcript_site_max_mb, transcript_git_warn_mb,
transcript_publish_min_interval_h, transcript_network_policy.

### Undo
1. Restore the old scripts from /workspace/harvest-sermons/backups/transcripts-pre-throttle-2026-12-14/ (transcripts_run.py, transcripts_fetch.py, transcripts_lib.py, pilot_fetch_captions.py, pilot_config.json, transcripts_state.json, this document).
   `cd /workspace/harvest-sermons && cp backups/transcripts-pre-throttle-2026-12-14/transcripts_{run,fetch,lib}.py backups/transcripts-pre-throttle-2026-12-14/pilot_fetch_captions.py scripts/ && cp backups/transcripts-pre-throttle-2026-12-14/pilot_config.json enrichment/`
2. The old routines (--mode weekly, --mode backfill --church ... --limit 15) keep working unchanged with the new scripts too; only the pacing/cap differ.
3. enrichment/transcripts_throughput.json can simply be deleted (it is only a log). Nothing on the site depends on it.
4. To loosen or tighten without restoring: edit the transcript_* keys in pilot_config.json (e.g. "transcript_daily_cap": 30).


---

## Gentle cap ramp-up and automatic site-repo history cleanup (added Dec 14 2026): how to undo

### 1. Cap ramp-up
- The effective daily cap starts at 20. After each full clean week (7 consecutive America/Detroit days on which the runs used the full cap
  and had zero blocks) it goes up by transcript_cap_ramp_step (5), up to transcript_cap_max (40). A day with no fetching run, or a day that did not use the
  full cap, breaks the streak (the cap stays where it is).
- If any block happens, the cap drops right away to the last level that completed a clean week (never below transcript_cap_min = 20) and the streak resets.
- State lives in enrichment/transcript_cap_state.json (current_cap, last_safe_cap, clean_day_streak, last_evaluated, history of changes with dates).
  pilot_config.json is NOT rewritten. transcript_daily_cap in pilot_config.json is only the starting value (and the cap used when the ramp is off).
- Days before ramp_started (Dec 14 2026) are ignored, so the old Dec 13/14 blocks do not count.
- --mode status and --mode throughput print a CAP= line (effective cap, last safe cap, streak).
- New keys in pilot_config.json (defaults in scripts/transcripts_lib.py): transcript_cap_ramp_enabled (true), transcript_cap_ramp_step (5), transcript_cap_max (40), transcript_cap_min (20).
- Undo: set "transcript_cap_ramp_enabled": false (the cap is then transcript_daily_cap again), or delete enrichment/transcript_cap_state.json to restart at 20.

### 2. Automatic old-version cleanup of the site repo
- scripts/site_git_trim.py runs at the end of every transcript publish run (not with --no-publish). When /workspace/harvest-sermons-site/.git is larger than
  transcript_git_trim_mb (400), it: saves a bundle backup backups/site-git-<date>.bundle (only the newest 2 bundles are kept), rewrites main so the newest
  transcript_git_keep_commits (5) commits stay unchanged and everything older becomes one base commit, prunes unreachable objects, and runs
  git push --force-with-lease origin main. The published files are checked to be identical before and after (otherwise it rolls back).
  It refuses if the working tree is dirty, the branch is not main, or local main differs from origin/main. The rewritten history has 6 commits (base + 5).
- The user approved losing old versions and force-pushing for this (Dec 14 2026). GitHub Pages source is branch main, path / (build_type legacy), so it redeploys after a force push.
- Result is logged in transcripts_run_last.json (site_git_trim), transcripts_state.json, transcripts_throughput.json (site_git_trim_last) and --mode status (SITE_GIT_TRIM=).
- Check without changing anything: venv/bin/python scripts/site_git_trim.py
- New keys: transcript_git_trim_enabled (true), transcript_git_trim_mb (400), transcript_git_keep_commits (5).
- Undo: set "transcript_git_trim_enabled": false. To restore old history after a trim: git fetch <bundle> main && git push --force-with-lease origin FETCH_HEAD:main
  (only possible while that bundle still exists; the newest 2 are kept). Note: restoring brings back the large history.

### Files
- Backups of the scripts and state before this change: backups/transcripts-pre-ramp-2026-12-14/ (transcripts_run.py, transcripts_lib.py, transcripts_fetch.py, pilot_config.json, transcripts_state.json, transcripts_throughput.json, this document).
- Full undo of both changes: copy those files back into scripts/ and enrichment/, delete scripts/site_git_trim.py and enrichment/transcript_cap_state.json.



## Bulletin song lists for 8 churches other than Hopkins (added Dec 14 2026): how to turn off / undo

Song TITLES (never lyrics) taken from the churches' own public weekly bulletins / orders of worship, plus New Era's stored YouTube
descriptions (no web requests). Churches: New Era, Harlem, Hope Church South Haven, Bentheim, Abbe, Overisel, Hamilton, Rehoboth.
Ottawa (members-only) and South Blendon are not included. Hopkins is unchanged and still uses Planning Center.

### Files
- enrichment/<church-slug>_songs.json : one per church (e.g. enrichment/harlem-reformed-church_songs.json). "dates" -> services with songs,
  source URL, format and matched archive row ids; "videos" -> card key (YouTube id, or the 7-character code in a bentheim.org/media URL) -> songs.
- enrichment/bulletin_songs_cache/<slug>/ : downloaded bulletin PDFs and index.json (fetch status). Safe to keep; reruns do not refetch cached files.
- enrichment/bulletin_songs_log.json : bulletins that were left out because the parse was uncertain or the date did not match.
- scripts/bulletin_songs_collect.py : collector (--mode weekly | backfill, --church SLUG, --no-network).
- sermon_index.json is never modified.

### Flags (enrichment/pilot_config.json)
- "use_bulletin_songs": true turns the merge on in scripts/build_html.py.
- "bulletin_songs_churches": {"<slug>": true|false} switches individual churches on or off.
- The lists are merged into the same songs map as the Hopkins Planning Center songs, so each card shows the same "Songs:" line and the
  song titles are searchable whether or not "Search full transcripts" is checked. A key that already has Hopkins songs is never replaced.

### Turn it off
1. Set "use_bulletin_songs": false in enrichment/pilot_config.json (or set a church to false in "bulletin_songs_churches").
2. Rebuild and publish:
   cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py
   cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
   cd /workspace/harvest-sermons-site && git add -A && git commit -m "Turn off bulletin songs" && git push origin main
   With the flag off the built page is identical to the page before this change (checked Dec 14 2026, ignoring the "Page built" time).

### Full undo
- Restore the files from before the change: backups/build_html.py.pre-bulletinsongs-2026-12-14 -> scripts/build_html.py,
  backups/pilot_config.json.pre-bulletinsongs-2026-12-14 -> enrichment/pilot_config.json,
  backups/PILOT_TRANSCRIPTS_REVERT.md.data.pre-bulletinsongs-2026-12-14 -> PILOT_TRANSCRIPTS_REVERT.md (data folder),
  backups/PILOT_TRANSCRIPTS_REVERT.md.site.pre-bulletinsongs-2026-12-14 -> /workspace/harvest-sermons-site/PILOT_TRANSCRIPTS_REVERT.md.
- Optionally delete scripts/bulletin_songs_collect.py, enrichment/*_songs.json (not hopkins_pco_songs.json), enrichment/bulletin_songs_cache/,
  enrichment/bulletin_songs_log.json.
- Rebuild and publish as above.

### Weekly refresh (Monday routine)
  cd /workspace/harvest-sermons && python3 scripts/bulletin_songs_collect.py --mode weekly
  then rebuild and publish as above. Weekly mode reads the current bulletins and retries recent missing weeks; cached PDFs are not downloaded again.
  Requests are sequential with random 4-10 s gaps and a 30-60 s pause every 10 requests; a church stops on HTTP 429/403 or repeated errors.

## Loose ends list (added Dec 14 2026): internal reference, how to run / undo

A running internal list of unresolved unknowns, to revisit later: bulletin songs that did not match an archive card, YouTube services with
captions turned off (transcript skipped), unmatched Hopkins Planning Center entries, and source gaps. It is NOT published on the public site.

### Files
- scripts/loose_ends.py : builds the list and retries unattached bulletin songs.
- enrichment/loose_ends.json : the list. Each item has category, church, date, title, url, reason, details (candidate archive rows etc.),
  first_seen, last_checked, status (open|resolved), resolved_on and history. Items that clear are marked resolved, never deleted;
  first_seen and history are kept across runs. An item that comes back is reopened (noted in history).
- digests/loose_ends.md and digests/loose_ends.csv : readable and spreadsheet versions.
- enrichment/loose_ends_seed.json : manual source-gap entries. Set "status": "resolved" on an entry to close it by hand.
  Entries from enrichment/bulletin_songs_log.json (skipped Abbe, Harlem, New Era bulletins) are added automatically.
- enrichment/bulletin_song_overrides.json : manual pins, e.g.
  {"church_slug": "harlem-reformed-church", "date": "2025-12-14", "service": "", "archive_row_id": "yt:9pwTyI9JUFQ", "note": "..."}.
  "service" is "" or "AM"/"PM". A pin is applied only if the row exists, is the same church, is dated the same day, has a card key, and the card
  does not already have songs.
- enrichment/bulletin_song_attachments.json : songs attached by auto-resolve or override, so they can be put back after the weekly collector
  rewrites the church songs files.
- sermon_index.json and scripts/build_html.py are not changed. Attached songs use the existing enrichment/<slug>_songs.json "videos" map,
  which is only used when "use_bulletin_songs" and the church switch are on.

### Auto-resolve rules
Each run re-applies remembered attachments, then retries every unattached bulletin service with the collector's own matcher. Songs are
attached only when that matcher returns exactly one row (for example a duplicate upload was reclassified, or a new upload is the only
service on that date), or when a manual override pins the service. Several candidates are never resolved by guessing.

### Weekly command (after the bulletin collector, before the site build)
  cd /workspace/harvest-sermons && python3 scripts/loose_ends.py
  Rebuild and publish only if it reports "songs attached this run" greater than 0 (or a remembered attachment was re-applied and the
  songs files changed):
  venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
  cd /workspace/harvest-sermons-site && git add -A && git commit -m "Attach bulletin songs from loose ends" && git push origin main
  Do not copy loose_ends files into /workspace/harvest-sermons-site.

### Undo
- Delete scripts/loose_ends.py, enrichment/loose_ends.json, enrichment/loose_ends_seed.json, enrichment/bulletin_song_overrides.json,
  enrichment/bulletin_song_attachments.json, digests/loose_ends.md, digests/loose_ends.csv.
- If attachments were made, restore the church songs files from backups/<slug>_songs.json.pre-looseends-2026-12-14 (none were made on Dec 14 2026).
- Revert docs before this section: backups/PILOT_TRANSCRIPTS_REVERT.md.data.pre-looseends-2026-12-14 and
  backups/PILOT_TRANSCRIPTS_REVERT.md.site.pre-looseends-2026-12-14.

## Bulletin details: sermon title / scripture / preacher filled from bulletins (added Dec 14 2026): how to turn off / undo

Where a video card has no sermon title (or only a generic one such as "Sunday Worship", "<Church> Livestream", a bare date), no scripture or no
preacher, and the same church's own public bulletin for that service names it, the bulletin value is shown on the card. Fill blanks only:
a value the video already states is never overwritten. When a generic video title is replaced, the original video title stays on the card
(shown in grey under the sermon title) and the filled value is searchable like any other title, preacher or scripture.
Churches covered: Harlem, Abbe, Hope Church South Haven, Overisel, Bentheim, Rehoboth (Hamilton parsed, nothing found). Only services that matched
exactly one card are used; a card whose existing title / scripture / preacher disagrees with the bulletin is skipped. Not covered: New Era (no
bulletins; its YouTube descriptions are already read by the earlier enrichment), Hopkins (Planning Center plan names hold no clean scripture,
preacher or sermon title; nothing is taken from them). Catalyst is a separate project and is not touched.

### Files
- scripts/bulletin_details.py : parses the cached bulletin PDFs (enrichment/bulletin_songs_cache/<slug>/) and writes the two files below.
  Offline; it only re-downloads a missing cached file when run with --refetch-missing (sequential, 4-10 s gaps via the song collector's fetcher).
- enrichment/bulletin_details_parsed.json : every parse (title, scripture, preacher, bulletin URL, date) - internal working file.
- enrichment/bulletin_details.json : THE OVERLAY, keyed by archive card id. Each field has: value, original (the empty/generic value it
  replaced), original_video_title (sermon title only), source_url (the bulletin) and bulletin_date. "skipped" lists services left alone and why.
- sermon_index.json is NEVER modified (sha256 b2d44a1e...c5, before and after).

### Flags (enrichment/pilot_config.json)
- "use_bulletin_details": true turns the merge on in scripts/build_html.py (it merges into copies of the items at build time).
- "bulletin_details_churches": {"<slug>": true|false} switches individual churches on or off.
- With "use_bulletin_details": false (or missing) the built page is identical to the page before this change, apart from the "Page built" time.
  Checked Dec 14 2026.

### Turn it off
1. Set "use_bulletin_details": false in enrichment/pilot_config.json (or set one church to false).
2. Rebuild and publish:
   cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py
   cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
   cd /workspace/harvest-sermons-site && git add -A && git commit -m "Turn off bulletin details" && git push origin main

### Full undo
- Restore the files from before the change (all in backups/, suffix .pre-bulletindetails-2026-12-14):
  build_html.py -> scripts/build_html.py, loose_ends.py -> scripts/loose_ends.py, bulletin_songs_collect.py -> scripts/bulletin_songs_collect.py,
  pilot_config.json -> enrichment/pilot_config.json, PILOT_TRANSCRIPTS_REVERT.md.data -> PILOT_TRANSCRIPTS_REVERT.md (data folder),
  PILOT_TRANSCRIPTS_REVERT.md.site -> /workspace/harvest-sermons-site/PILOT_TRANSCRIPTS_REVERT.md, site_index.html -> the site's index.html.
- Optionally delete scripts/bulletin_details.py, enrichment/bulletin_details.json and enrichment/bulletin_details_parsed.json.
- Rebuild and publish as above.

### Weekly (Monday routine)
  cd /workspace/harvest-sermons && python3 scripts/bulletin_songs_collect.py --mode weekly
    (the collector now ends by running the offline details step itself, so new bulletins are enriched in the same run)
  python3 scripts/bulletin_details.py --mode weekly      # same step on its own; safe to run again
  python3 scripts/loose_ends.py                          # attaches songs once a match is clear AND refreshes the details overlay
  venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
  cd /workspace/harvest-sermons-site && git add -A && git commit -m "Weekly update" && git push origin main


---

## Bible passage browsing, clickable transcript lines, compact transcript files (added Dec 14 2026): flags and how to undo each

Three independent features, each behind its own flag in `/workspace/harvest-sermons/enrichment/pilot_config.json` (all three are true now). `sermon_index.json` is never modified.
After changing a flag, rebuild and publish the usual way (the Monday routine and the nightly transcripts_run both rerun `scripts/build_html.py` and `git add -A` the site repo):
`cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html && cd /workspace/harvest-sermons-site && git add -A && git commit -m "Flag change" && git push origin main`
(Do not push between about 1:20 AM and the end of the 2 AM transcript run; check `ps aux | grep transcripts_run`.)

### 1. Browse by Bible passage: `"enable_bible_passages": true`
- What it does: the build writes `passages.html` (a self-contained page: pick a book, then a chapter) next to the main page and into the site repo, and adds a "Browse by Bible passage" link to the main page header.
  It reads the same rows as the main page (so scripture lines filled from bulletins are included). It is regenerated on every build, so new sermons appear by themselves.
- Parsing is in `scripts/bible_passages.py` (no network; identical copy in the Catalyst repo). Ranges, several references, abbreviations and odd formats are read; anything unclear (unknown book, chapter that does not exist, a bare number with no book) goes to the "other" list and is never guessed.
- Undo: set the flag to false (or delete the key) and rebuild. The build then deletes `passages.html` from the output folder and the site repo and the header link disappears; nothing else changes.

### 2. Click a transcript line to open the video at that moment: `"transcript_click_to_seek": true`
- The caption files already cached in `enrichment/raw_captions/` carry start times. `scripts/transcript_timeline.py` turns them into a short list `tl` = [seconds, character offset, ...] (about one point per 12 seconds and one per 2-minute paragraph) stored in the processed record
  (`enrichment/transcripts_processed/<vid>.json` and `enrichment/hopkins_transcripts_2024_2026.json`). It never changes the transcript text (the code checks that the rebuilt text is identical, otherwise it stores no timeline).
  `scripts/pilot_process.py` and `scripts/transcripts_process.py` add it for every new transcript automatically (the nightly run calls both). Existing transcripts were back-filled from the cached captions, no network.
- On the page, "View transcript" shows each line as a link to `https://www.youtube.com/watch?v=<id>&t=<seconds>s` (new tab / YouTube app) with a small time badge at the start of each paragraph. Search highlighting still works inside it.
- Undo: set the flag to false and rebuild. The site files then carry no `tl` and the page shows plain text. The `tl` fields can stay in the enrichment files (they are ignored); to remove them completely, run `venv/bin/python scripts/transcripts_process.py --force` after restoring `transcripts_process.py` and `pilot_process.py` from `backups/passages-features-2026-12-14/`.

### 3. Compact transcript files: `"transcript_compact_files": true`
- Instead of `transcripts/v/<id>.json`, the site repo holds `transcripts/c/<id>.json.gz` (gzip level 9, fixed header so unchanged transcripts never show up as git changes). A file is fetched only when someone opens "View transcript" (as before) and unpacked in the browser (DecompressionStream; the page checks the gzip header, so a server that unpacks it itself also works).
  A browser too old for DecompressionStream shows "This browser is too old to open the compressed transcript" (iOS 16.4+ and all current browsers are fine).
- Pagefind search is untouched: same index, same snippets, same behavior. Checkbox off = exactly as before. Song titles still always searchable.
- Undo: set the flag to false and rebuild: the build writes the plain `transcripts/v/*.json` files again and deletes `transcripts/c/`.
- Size guard and history trim are unchanged (they measure the site folder and .git; compact files only make the folder smaller). `transcripts_run.py` fingerprints the three new flags (FLAG_KEYS), so flipping one triggers a rebuild at the next run.

### Files involved
- New: `scripts/bible_passages.py`, `scripts/transcript_timeline.py`.
- Small edits: `scripts/build_html.py` (passages block before the page is written, transcript file writer, transcript viewer JS, link), `scripts/pilot_process.py`, `scripts/transcripts_process.py`, `scripts/transcripts_run.py` (FLAG_KEYS).
- Backups of those files and of pilot_config.json from just before this change: `backups/passages-features-2026-12-14/` (do not blindly restore build_html.py or pilot_config.json from there: other work was added after; use the flags above).
- Visitor-facing summary: `/workspace/harvest-sermons/FEATURES.md`.


---

## Deeper bulletin search + Hopkins bulletin fallback (added Dec 14-15 2026): what changed, how to turn off / undo

### What was added
- More bulletin history for the churches that already had a bulletin source, found with sitemaps, the church sites' own listing pages and our own
  headless Chrome (fresh temporary profile; never the signed-in box browser, no cookies):
  Overisel (S3 files named <m>.<d>.<yy>_bulletin.pdf or <m>.<d>.<yy>.pdf, probed for every archive Sunday back to 2020-04; the bucket has files only from 2022-05-15),
  Bentheim (the series page only shows 12 items until "View More" is pressed: scripts/render_listings.py bentheim saves the full list),
  Hope Church South Haven (each Sunday is a subspla.sh short link whose Subsplash page needs JavaScript: scripts/render_listings.py southhaven),
  Rehoboth (the /sermons pages, ?mc-page=N, attach each week's bulletin PDF; a second parser reads the older centred "ORDER OF SERVICE" layout),
  Abbe (dated-URL probing extended back to 2018 and the "dead year" cut-off raised from 6 to 26 consecutive misses).
- Hopkins: scripts/hopkins_bulletin_songs.py + enrichment/hopkins_bulletin_songs.json (see below).
- No new churches needed a new weekly code path; every addition above runs inside the existing step 3b
  (python3 scripts/bulletin_songs_collect.py --mode weekly), which now also calls the Hopkins fallback.

### Hopkins bulletin fallback (Planning Center always wins)
Command:   cd /workspace/harvest-sermons && python3 scripts/hopkins_bulletin_songs.py [--dry-run] [--no-network] [--url PDF_URL --date YYYY-MM-DD]
Data:      enrichment/hopkins_bulletin_songs.json (separate from hopkins_pco_songs.json, so scripts/pco_songs_merge.py never overwrites it),
           PDF cache enrichment/hopkins_bulletin_cache/<date>.pdf
Source:    https://www.hopkinscommunitychurch.org/bulletin/ (the .org site; the .net domain is not the church). Page 1 of the weekly bulletin PDF lists the
           songs between the date line and "Today's Message". Titles only, as printed; an unclear page is logged, never guessed.
Rule:      only for Hopkins services with no real Planning Center song titles (no plan matched, or a plan with only "Song" placeholders - children-led Sundays).
           build_html.py adds a bulletin list only where the card has no Planning Center list; if Planning Center later gets real songs, the Planning Center list
           is shown and the bulletin entry is marked "superseded_by_pco".
Flag:      enrichment/pilot_config.json "use_hopkins_bulletin_songs": true   (set false to hide all of them; the page is then identical to before)
First entry: 2026-11-29 (yt:Ui-wCaAUCow), 9 titles typed in by hand from the bulletin PDF; the PDF misprint "Go, Tell It On Then Mountains" is recorded in
           "title_cleanup" as "Go, Tell It on the Mountain". The card's title ("Our Father in Heaven...") and scripture are untouched
           (the bulletin says "When You Pray..." Matthew 6:5-8; sermon_index.json is never modified).
Loose ends: scripts/loose_ends.py marks the matching "archive service without a plan" item resolved (with a note) when the video has a bulletin entry.
Weekly:    runs at the end of bulletin_songs_collect.py (only without --church / --no-network), before the details step.

### Turn it off / undo
1. Hopkins fallback only: set "use_hopkins_bulletin_songs": false in enrichment/pilot_config.json.
2. Deeper bulletin history for one church: set that church to false in "bulletin_songs_churches" / "bulletin_details_churches".
3. Rebuild and publish:
   cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
   cd /workspace/harvest-sermons-site && git add -A && git commit -m "Turn off deeper bulletin songs" && git push origin main
4. Full undo of the code: backups/bulletin_songs_collect.py.pre-deepsearch-2026-12-14 -> scripts/bulletin_songs_collect.py; remove the "Hopkins bulletin songs" try-block from
   scripts/build_html.py and the "hopkins_bulletin_songs" block in scripts/loose_ends.py main(); delete scripts/hopkins_bulletin_songs.py, scripts/render_listings.py,
   scripts/cdp_lite.py, enrichment/hopkins_bulletin_songs.json. The survey notes are in enrichment/bulletin_songs_survey2/.

### Results of the deeper search (Dec 14-15 2026, songs titles only)
| Church | Services with songs before -> after | Date range now | Matched to cards before -> after |
|---|---|---|---|
| Overisel | 7 dates -> 188 dates (360 services AM/PM) | 2022-05-15 .. 2026-11-22 | 12 -> 347 |
| Bentheim | 12 -> 134 | 2024-03-17 .. 2026-12-13 | 10 -> 98 |
| Hope Church South Haven | 34 -> 70 | 2025-07-20 .. 2026-12-13 | 34 -> 67 |
| Rehoboth | 4 -> 59 | 2024-09-01 .. 2026-12-13 | 4 -> 56 |
| Abbe | 215 -> 227 | 2019-11-03 .. 2026-12-13 | 192 -> 204 |
| Harlem, New Era, Hamilton | unchanged (already complete from their sources) | | |
Bentheim non-song lines found among the songs ("Profession of Faith: ...", "Sing: 5 p.m.", commissionings) are filtered out (BEN_SKIP in bulletin_songs_collect.py).
Not found: Overisel 2026-11-29, 12-06, 12-13 and 2026-09-27 (no file on the church's S3 bucket under either known name or any "& insert" variant tried).



---

## Preacher pages, church pages, Reformed standards index and scripture links (added Dec 15 2026): flags and how to undo

Flags in enrichment/pilot_config.json (all independent; each off = nothing is written and the files are deleted on the next build):
  "enable_preacher_pages": true     -> preachers.html (index + one section per preacher at preachers.html#<slug>)
  "enable_church_pages": true       -> churches.html + churches/<church>.html (one page per directory church)
  "enable_confessions_index": true  -> confessions.html (Heidelberg LD 1-52, Belgic 1-37, Canons of Dort heads/articles, Belhar; explicit mentions only)
  "enable_scripture_links": true    -> scripture-links.js (every scripture reference becomes a tap target with an NIV / ESV sheet that opens BibleGateway in a new tab)
No Bible text is stored. NIV/ESV are only linked. Transcripts are never used to build the standards index. sermon_index.json is only read.

Code (standard library only; identical copies in /workspace/catalyst-sermons/scripts/): scripts/site_extras.py (orchestrator, called once from build_html.py), preacher_pages.py,
church_pages.py, confessions_index.py, pages_common.py, scripture_links.py. bible_passages.py gained two optional arguments and a .scr class on its scripture line.
Hand-reviewed data file: enrichment/preacher_aliases.json (exclude / map / merge lists; delete an entry to undo a merge). Logs written on every build:
enrichment/people_merge_log.json (every merged spelling, excluded value and suggestion that was NOT merged) and enrichment/people_church_confessions_report.json (counts).

### Turn one feature off
1. Set its flag to false in enrichment/pilot_config.json.
2. Rebuild + publish (the build deletes that feature's files and its links on the main page):
   cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py && cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html
   cd /workspace/harvest-sermons-site && git add -A && git commit -m "Turn off <feature>" && git pull --ff-only && git push origin main
   (Never push between 1:20 AM and the end of the 2 AM transcripts_run.py run.)
   Names merged wrongly: edit enrichment/preacher_aliases.json and rebuild.

### Full undo of the code
Backups from just before: backups/people-church-confessions-2026-12-15/ (scripts/, pilot_config.json, FEATURES.md, this file, the previous main page and passages.html).
Restore scripts/build_html.py and scripts/bible_passages.py from there, delete scripts/{site_extras,preacher_pages,church_pages,confessions_index,pages_common,scripture_links}.py and
enrichment/preacher_aliases.json, remove the four flags, rebuild, then in the site repo delete preachers.html churches.html churches/ confessions.html scripture-links.js and publish.
Files changed in build_html.py: a per-entry list _recs.append(...) in the rows loop, one try-block before the Bible passage block (calls site_extras.run), two arguments to bible_passages.build_page,
and a link row + script tag added to the main page just before it is written.


---

## Series pages, per-sermon pages, transcripts on the extra pages (added Dec 15 2026): flags and how to undo

Flags in enrichment/pilot_config.json (each off = nothing is written and the files are deleted on the next build):
  "enable_series_pages": true         -> series.html + the "Series:" tags/links (series come ONLY from explicit text in a title/description; never guessed; per church only)
  "enable_sermon_pages": true         -> s/<slug>.html for every regular sermon (about 4,960 small files), sermon-page.css, sermon-page.js, sitemap.xml, robots.txt, and the
                                         "Details" links on every card. OFF removes the s/ folder, those files and the links.
  "enable_transcript_on_pages": true  -> transcript-view.js + the "View transcript" box on church / preacher / standards / series cards and on sermon pages (default on; false removes it)
Slug: the YouTube video id for yt: ids, otherwise x + the first 9 hex characters of sha1(sermon id). Pages are deterministic (no build time inside), so a rebuild only changes the pages whose data changed;
a new transcript only adds the "View transcript" box. Written by scripts/site_extras.py (called from build_html.py, so the 2 AM transcripts_run.py publish regenerates them); the build deletes pages of sermons that are gone
and git add -A stages deletions. Code: scripts/series_index.py (series rules), series_pages.py, sermon_pages.py (shared copies in /workspace/catalyst-sermons/scripts/).
Turn off: set the flag(s) false, run venv/bin/python scripts/build_html.py, cp harvest-network-sermons.html /workspace/harvest-sermons-site/index.html, then git add -A / commit / pull --ff-only / push in the site repo
(never between 1:20 AM and the end of the 2 AM run).
Full undo of the code: backups/series-sermon-pages-2026-12-15/ holds the previous scripts/, pilot_config.json and docs; restore build_html.py, pages_common.py, preacher_pages.py, church_pages.py, confessions_index.py,
bible_passages.py, site_extras.py from there, delete series_index.py series_pages.py sermon_pages.py, remove the three flags, rebuild and delete s/ series.html sermon-page.* sitemap.xml robots.txt transcript-view.js from the site repo.
Changes in build_html.py: sys.path + _SP_ON + pages_common import near the top; a slug appended to each row (rows[-1].append) and to _recs ('id','prec'); the data rows carry a slug only when it cannot be derived from the YouTube url;
the main list JS (sgOf / Details link); the extras call passes transcript availability and song titles from data['pilot'].
Note: sitemap.xml and robots.txt sit under /harvest-sermons/ on github.io; crawlers only honor a robots.txt at the host root, so robots.txt here is informational and the sitemap should be submitted in Search Console.


---

## Clickable confession references (added Dec 15 2026): flag and how to undo

Flag: "enable_confession_links": true (Harvest: enrichment/pilot_config.json; Catalyst: network.json). Off = confession-links.js is deleted on the next build and the references go back to plain text / plain links to confessions.html.
Code: scripts/confession_links.py (writes confession-links.js; the page-number table is inside it), the "Standards:" chips in pages_common.py (cards), sermon_pages.py (chips + description), confessions_index.py (Great Lakes Catechism detection, .ev text scanned).
Source: the five PDFs on https://arc21.org/creeds-confessions (https://arc21.org/s/HeidelbergCatechism.pdf, BelgicConfession.pdf, CanonsofDordt.pdf, Belhar-Confession_1986.pdf, great_lakes_catechism_on_marriage_and_sexuality_update-2.pdf),
downloaded Dec 15 2026 to /workspace/people-church-work/arc/. They are the CRC/RCA edition (Heidelberg 49 pages, Belgic 44, Canons of Dort 31) and the Belhar (4) / Great Lakes (7) documents; the PDFs carry no copyright page, but they are modern
copyrighted translations/works, so NO standard text is stored or shown: the site only links to ARC's PDF at #page=N and states the page number. Page numbers are physical PDF pages found by scanning each PDF
(Lord's Day headings, "N Q." markers, "Article N", Canons "The ... Main Point" headings). To refresh after ARC replaces a PDF: re-download, re-run the scan (scripts in /workspace/people-church-work/pagemap2.py + mk_cl.py), and rebuild.
Great Lakes Catechism is detected only when named ("Great Lakes Catechism").


---

## Visit counting with GoatCounter (added Dec 15 2026): flag and how to undo

Flag: "enable_goatcounter": true and "goatcounter_code": "harvestsermons" (Harvest: enrichment/pilot_config.json). Dashboard: https://harvestsermons.goatcounter.com/ (account owned by the site owner; one code covers every network site, the stats keep each site apart by the page path, e.g. /harvest-sermons/...).
What it adds: just before </body> on every generated page (main page, Bible passages, preachers, churches, series, standards and every s/<id>.html) one tiny inline script plus
<script data-goatcounter="https://harvestsermons.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>. GoatCounter sets no cookies and shows no banner. Nothing else is added.
Your own visits (updated Dec 15 2026): open https://reformedsermonarchive.org/harvest-sermons/#toggle-goatcounter once on each browser/device (works on page load and when only the # part changes). A banner at the top (no alert(), which iPhone browsers can suppress) says whether counting is now off or on, with a close button and a Check status link; the # is then removed so a refresh does not toggle again. Reliable alternative: https://reformedsermonarchive.org/harvest-sermons/counting.html shows this browser's status and has two big buttons (Don't count my visits / Count my visits). That page never loads count.js (it is not counted) and is not in sitemap.xml (it has noindex). It exists only while the flag is on (written by scripts/site_extras.py with gc_counting_page() in pages_common.py; removed on the next build when the flag is off). If a page was cached (GitHub Pages max-age 600 s), wait ten minutes or use counting.html.
localStorage belongs to the origin (reformedsermonarchive.org), so one toggle covers both the Harvest and Catalyst sites in that browser.
Code: scripts/pages_common.py (gc_snippet, GC_TAG, page()), scripts/sermon_pages.py (s/ pages), scripts/site_extras.py (sets GC_TAG), main page and passages page in scripts/build_html.py. Backups of the files before the change: backups/goatcounter-2026-12-15/.
### Turn it off
Set "enable_goatcounter": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, then copy harvest-network-sermons.html to the site as index.html) and push the site repo. Every page returns byte-identical to before (no script). Weekly and nightly (transcripts_run.py) rebuilds use the same flag, so they keep it off.
### Full undo of the code
Copy the files from backups/goatcounter-2026-12-15/ back over scripts/ (and the config file), rebuild and push. Past visit data stays in the GoatCounter account (delete the site there if wanted).

## Page search box and find-in-transcript (added Dec 15 2026): flags and how to undo
What it adds (Harvest only for the transcript parts): a search box (id psq) on the church pages (churches/<slug>.html), preachers.html, confessions.html and series.html; it searches the sermons listed on the page by title, scripture passage and song title (client side, from data already on the page, no Pagefind) and, when transcripts exist, "Transcript matches" through the existing Pagefind index (filter vid = the video ids listed on the page; the index itself is NOT changed). Pagefind is loaded only when the box is focused or typed in. Sermon pages with a transcript (s/<id>.html) get a find-in-transcript bar (id tsq: highlights, n of N, Prev/Next, time of the match; ?q=word in the address pre-fills it). New files on the site: page-search.js (box) and transcript-search.js (transcript matches and the find bar). Pages only reference them while the flags are on.
Flags in enrichment/pilot_config.json:
- "enable_page_search": true|false  -> the metadata box (title, scripture, song) on the four list-page types.
- "enable_page_transcript_search": true|false -> transcript matches in that box plus the find bar on sermon pages (needs transcripts on pages; Harvest only).
### Turn it off
Set both flags to false (or just one), rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to the site as index.html) and push the site repo. With both off every page is byte-identical to before (apart from the build time) and page-search.js / transcript-search.js are removed. The nightly (transcripts_run.py --mode publish) and weekly builds read the same flags. The main page's "Search full transcripts" toggle is untouched by this feature.
### Full undo of the code
Copy the files from backups/page-transcript-search-2026-12-15/ back over scripts/ (pages_common.py, church_pages.py, preacher_pages.py, confessions_index.py, series_pages.py, sermon_pages.py, site_extras.py) and enrichment/pilot_config.json, rebuild and push. Code: scripts/pages_common.py (PS_JS = page-search.js, TS_JS2 = transcript-search.js, ps_box, ps_tag, sync_ps, ts_find_tag), the PS_HOOK blocks in church_pages.py, preacher_pages.py, confessions_index.py and series_pages.py, sermon_pages.py (find bar placeholder), site_extras.py (flags).
Note: the same shared files also run for the Catalyst network (flag enable_page_search in its network.json, metadata search only). Catalyst never gets transcript matches because its build has no transcripts (tx is None), so PS_TS stays off there.


## Title opens the sermon page (flag enable_title_to_sermon_page, added 2026-12-15)
What it does: a sermon's TITLE links to its own page (s/<slug>.html) on the main list (build_html.py JS), church pages, preacher pages, standards page (pages_common.py card_js / card_html) and the Bible passages page (bible_passages.py), whenever a sermon page exists (same test the old "Details" link used). The old "Details" link is replaced by a small original-source link ("YouTube" for YouTube links, otherwise "Source"). Sermons without a page keep the old title link. Series pages and page-search results already linked to the sermon page. Nothing in sermon_index.json or any data file is touched; this is a rendering change only.
Flag in enrichment/pilot_config.json: "enable_title_to_sermon_page": true|false (also needs enable_sermon_pages).
### Turn it off
Set "enable_title_to_sermon_page": false, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to the site as index.html) and push the site repo. Every page returns byte-identical to before (apart from the build time): titles link to the video/podcast/church page again and the "Details" link is back. The nightly (transcripts_run.py --mode publish) and weekly builds read the same flag.
### Full undo of the code
Copy the files from backups/title-link-2026-12-15/ back over scripts/ (pages_common.py, build_html.py, bible_passages.py, site_extras.py) and enrichment/pilot_config.json (and FEATURES.md / this file if you also want the notes gone), rebuild and push. Code: pages_common.py (TTL_ON, TTL_* patch strings, ttl_main_patch, ttl_passages_patch, card_js, card_html, src_label), build_html.py (_TTL_ON + one patch call after the main page JS is assembled), bible_passages.py (build_page picks the patched JS), site_extras.py (sets PC.TTL_ON). The same shared files also run for Catalyst (flag in its network.json).


## Corrections inbox (flags enable_corrections_overlay and enable_corrections_link, added 2026-12-15)
What it does: (1) a "Send a correction" mailto link (reefpenguin45+corrections@mail.grokbot.com, prefilled subject with site, church and sermon title/date) in the footer of the main page, church pages and sermon pages (pages_common.py corr_link, church_pages.py, sermon_pages.py, build_html.py); (2) an overlay, corrections/corrections.json, of confirmed corrections from a church's official contacts (title, date, preacher, scripture, series, songs, source link, or hide one record), applied to COPIES of the records at build time by scripts/corrections_lib.py (called from build_html.py; series override in series_index.py). sermon_index.json and every other data file are never modified. Support files: corrections/official_contacts.json (addresses published on each church's own site), corrections/log.jsonl, corrections/PLAYBOOK.md, scripts/apply_correction.py, scripts/why_missing.py, scripts/build_official_contacts.py.
Flags in enrichment/pilot_config.json: "enable_corrections_overlay": true|false and "enable_corrections_link": true|false.
### Turn it off
Link only: set "enable_corrections_link": false. Overlay only: set "enable_corrections_overlay": false (corrections stop applying and hidden sermons come back). Then rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to the site as index.html) and push the site repo. With both off every page is byte-identical to before (apart from the build time). Weekly and nightly rebuilds use the same flags. To undo one correction instead: python3 scripts/apply_correction.py remove --id cor-... and rebuild.
### Full undo of the code
Copy the files from backups/corrections-2026-12-15/ back over scripts/ (build_html.py, pages_common.py, church_pages.py, sermon_pages.py, site_extras.py, series_index.py) and enrichment/pilot_config.json, delete scripts/corrections_lib.py, apply_correction.py, why_missing.py, build_official_contacts.py and the corrections/ folder if you also want the data gone, rebuild and push. pages_common.py, church_pages.py, sermon_pages.py, site_extras.py, series_index.py and corrections_lib.py are identical copies of the other network's; restore both networks together.


## Service timestamps, no lyrics in transcripts, song pages (flags enable_service_timestamps, hide_music_in_transcripts, enable_song_pages, added 2026-12-15)
What it does:
(1) enable_service_timestamps: sermon pages get a "Jump to sermon ▶ mm:ss" button (Hopkins only, where two detectors agree within 15 s, or where the older pilot_process.py found no start and the caption detector clearly worked) and a small ▶ (certain) or ≈ (near-certain) time button beside each song (every Harvest church with captions). s/<id>.html?t=<seconds>, #sermon and #song-N open the page with the video at that moment. Settings: "service_timestamps_min_conf": "medium" (high + near-certain; "high" = certain only), "service_timestamps_churches": {"default": "songs", "hopkins-community-church": "sermon+songs"}. Data: enrichment/service_timestamps.json (rewritten each build).
(2) hide_music_in_transcripts: in the PUBLISHED copies only (transcripts/c/*.json.gz and the Pagefind search index), every caption stretch marked [music]/[singing]/♪ is replaced by one line "♪ Song (words omitted)". Whole-service transcripts whose captions have no music marks are trimmed to the sermon (start = reliable sermon start, end = the first song after it) or, when that is not possible, held back from the site and transcript search. enrichment/raw_captions/, enrichment/transcripts_processed/ and hopkins_transcripts_2024_2026.json are never changed. Data: enrichment/transcript_music_spans.json. Owner review list (conflicting sermon starts, held-back transcripts): digests/timestamps_review.md.
(3) enable_song_pages: songs.html (A-Z with counts and a filter box) and songs/<slug>.html (every service that lists the song, newest first, linking to the sermon page, opened at the song where a time exists). Song titles on sermon pages and on the main-page cards link to the song page. Titles are combined only when identical after ignoring case, accents and punctuation. Titles only, never lyrics. Song pages are in the sitemap and carry the GoatCounter snippet and the "Send a correction" link.
Code: scripts/service_timestamps.py (new; no network; runs inside build_html.py, so the nightly transcripts_run.py publish and the Monday build both use it), scripts/song_pages.py (new, shared with Catalyst), scripts/build_html.py (filter before the transcripts are published; timestamps + song sources before the extra pages; main-page song links), pages_common.py (SONG_ON, TS, song_key/song_slug, SGL_JS, song_main_patch), sermon_pages.py (buttons, song links, CSS_X/JS_X, sitemap entries), site_extras.py (flags, Songs nav entry).
### Turn it off
Set any of "enable_service_timestamps", "hide_music_in_transcripts", "enable_song_pages" to false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to the site as index.html) and push the site repo. With all three off every page, transcript file and the search index are byte-identical to before (apart from the build time; verified 2026-12-15 by hashing every site file); songs.html and songs/ are removed. With only hide_music_in_transcripts off, the original transcripts (with sung words) come back.
### Full undo of the code
Copy the files from backups/timestamps-songpages-2026-12-15/ back over scripts/ and enrichment/pilot_config.json, delete scripts/service_timestamps.py and scripts/song_pages.py, rebuild and push. pages_common.py, sermon_pages.py, site_extras.py and song_pages.py are identical copies of the Catalyst ones; restore both networks together.

## Calendar view (flag enable_calendar_view, added 2026-12-15)
What it does: calendar.html, a month grid (previous / next month, month and year pickers) where each date with sermons shows its count. Tapping a date lists every church's sermon(s) that day, grouped by church (folded by church when a date has more than 40), with the title opening s/<id>.html (as on the other lists while enable_title_to_sermon_page is on), the preacher, the scripture and the small YouTube/Source link. It opens on the most recent Sunday with sermons; calendar.html#YYYY-MM-DD opens a date. By default only regular sermons and services are counted, as on the main list; "Include upcoming & other uploads" adds the rest, and approximate dates carry the same ≈ and note as the main list. "Calendar" is added to the browse links on the main page and the other pages, and calendar.html is in sitemap.xml. The data is embedded in the page (compact per-date lists); no external libraries. Everything comes from the same records as the other pages; sermon_index.json is only read.
Code: scripts/calendar_pages.py (new, identical copy in the Catalyst scripts/ folder), scripts/site_extras.py (flag, Calendar nav entry, writes/removes calendar.html), scripts/build_html.py (adds the category label and approximate-date note to the in-memory records only). It is rebuilt by every build_html.py run, so the Monday build and the nightly transcripts_run.py publish both refresh it.
### Turn it off
Set "enable_calendar_view": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to the site as index.html) and push the site repo. Every page returns byte-identical to before (apart from the build time; verified 2026-12-15 by hashing every site file) and calendar.html is removed.
### Full undo of the code
Copy the files from backups/calendar-view-2026-12-15/ back: scripts/build_html.py and scripts/site_extras.py into scripts/, enrichment/pilot_config.json (or just remove the "enable_calendar_view" line), FEATURES.md and PILOT_TRANSCRIPTS_REVERT.md; delete scripts/calendar_pages.py, rebuild and push. site_extras.py and calendar_pages.py are identical copies of the Catalyst ones; restore both networks together.

## Exact upload dates for estimated-date entries (flag enable_exact_upload_dates, added 2026-12-15)
What it does: about 1,260 Harvest entries (South Blendon ~520, Overisel ~498, Rehoboth ~242) had an estimated date (date_precision not "day", shown as ≈). With Tom's approval (2026-12-15, t141u), their metadata was read from the official YouTube Data API v3 (videos.list, part=snippet,liveStreamingDetails, up to 50 ids per call) by scripts/exact_dates_api.py and stored in enrichment/exact_dates_raw.jsonl. The API key is read only from the environment variable YOUTUBE_API_KEY and is never written to disk. scripts/exact_dates_compile.py writes the overlay enrichment/exact_upload_dates.json using the Dec 12 enrichment date rules: reference = live start (Detroit local date) if present, else publishedAt (Detroit local date); then a full date in the title, a full date in the first 6 description lines (ignored if more than 60 days from the reference), a month and day with the year from the reference, otherwise the reference date. Blank pastor / scripture / sermon_title are filled with the Dec 12 parse() of the title and description, blanks only. At build time, when "enable_exact_upload_dates" is true in enrichment/pilot_config.json, scripts/build_html.py applies the overlay to COPIES of the items, only to entries whose stored date is estimated. sermon_index.json is never modified. A correction still wins. Result 2026-12-15: 1,260 resolved, 0 unavailable; approx-dated entries on the main page went from 1,260 to 0. Transcripts data and the 2 AM transcripts_run.py are not touched.
Code: scripts/exact_dates_api.py, scripts/exact_dates_compile.py, scripts/build_html.py (overlay step). Not part of any scheduled job, except that the normal build applies the overlay while the flag is on.
Flag: "enable_exact_upload_dates": true|false in enrichment/pilot_config.json.
### Turn it off
Set "enable_exact_upload_dates": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, then copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html) and push the site repo. The site returns to the estimated dates, byte-identical to before this feature apart from the build time (verified 2026-12-15 by hashing every site file). The build also removes the sermon pages that were added for entries that became regular, so no manual cleanup is needed.
### Full undo of the code
Copy the files from backups/exact-dates-2026-12-15/ back: scripts/build_html.py into scripts/, enrichment/pilot_config.json, FEATURES.md and PILOT_TRANSCRIPTS_REVERT.md (both copies). Delete scripts/exact_dates_api.py and scripts/exact_dates_compile.py. The overlay files in enrichment/ can stay; they are ignored while the flag is off. Rebuild and push.

## Captions fetched on Tom's PC (flag enable_tom_pc_captions, added 2026-12-15)
What it does: Tom runs a small Windows kit (/workspace/tom-pc-transcripts-kit/, zip /workspace/tom-pc-transcripts-kit.zip: "Get transcripts.bat", fetch_captions.py, queue.json, README.txt) once a day. It fetches public English captions only (manual first, then auto) for up to 20 videos from queue.json, with random 30-90 s pauses, one run per day, and stops at once on a block (then refuses to run for 2 days). It writes harvest_captions_YYYY-MM-DD.json, which Tom attaches in the Grok Bot chat. It uses youtube-transcript-api==1.2.6, no cookies, no sign-in, no browser session.
Queue / duplicates: enrichment/tom_pc_reserved.json lists 200 Hopkins Community Church videos, the oldest pending ones (2020-04-21 to 2022-11-23), the same list as queue.json in the kit. While "enable_tom_pc_captions": true, scripts/transcripts_fetch.py plan() skips those IDs (counted as reserved_tom_pc), so the nightly run, which works newest first, never fetches them. With the flag off or missing, plan() is exactly as before (checked 2026-12-15 against the backup copy).
Ingest: venv/bin/python scripts/ingest_tom_captions.py <results file> [--dry-run] [--allow-unreserved]. It validates the file, writes enrichment/raw_captions/<vid>.json ({vid, kind, lang, snippets}) and caption_status.json entries (state ok/none, ts, tries, church, date) in the same format as transcripts_fetch.py, skips IDs that already have captions or a "none" record, and logs blocked/error entries only in its own log. Source "tom-pc" is recorded in enrichment/tom_pc_ingest_log.json, not in existing schemas. It rejects videos that are not in the Harvest archive or not reserved (unless --allow-unreserved). It refuses to write while the flag is off. sermon_index.json is only read. The next transcripts_run.py run (nightly, or --mode publish) processes and publishes the new captions as usual.
Files: scripts/ingest_tom_captions.py (new), scripts/transcripts_fetch.py (reserved-ID skip in plan(), behind the flag), enrichment/tom_pc_reserved.json (new), enrichment/tom_pc_ingest_log.json (created on first ingest), enrichment/pilot_config.json (flag), /workspace/tom-pc-transcripts-kit/ and .zip. Backups of the files before this change: backups/tom-pc-captions-2026-12-15/.
### Turn it off
Set "enable_tom_pc_captions": false in enrichment/pilot_config.json. The nightly fetcher then plans exactly as before and may fetch the reserved IDs itself once it reaches them (newest first); ingest refuses new files. Captions already ingested stay, because they are ordinary captions. No site rebuild is needed for the flag itself.
### Full undo of the code
Copy backups/tom-pc-captions-2026-12-15/transcripts_fetch.py back to scripts/, and remove the "enable_tom_pc_captions" line from enrichment/pilot_config.json. Delete scripts/ingest_tom_captions.py, enrichment/tom_pc_reserved.json and enrichment/tom_pc_ingest_log.json (if present). Remove the FEATURES.md entry and this section. To also remove captions that came from Tom's PC, delete enrichment/raw_captions/<vid>.json and the caption_status.json entry for each vid listed in enrichment/tom_pc_ingest_log.json ("ingested") before deleting that log, then the next build drops their published transcripts. Do not touch google83fbca4f7fc95e7a.html or counting.html.


## Podcast-audio transcripts (flags enable_podcast_transcripts, podcast_transcripts_publish, podcast_transcripts_repair, podcast_transcripts_churches, podcast_transcripts_nightly_max; added 2026-12-15)
What it does: churches that publish sermon audio as a podcast but have no captions can get a computer transcript. Approved by Tom on 2026-12-15 at 8:37 PM ET for West Copake Reformed Church (podcast feed https://media.rss.com/wcrc/feed.xml). Local speech-to-text only: faster-whisper medium.en, int8, beam 5, in /workspace/podcast-transcripts-pilot/stt-venv (needs av==15.1.0). A repair pass re-transcribes spans the first pass dropped (gaps of 25 s or more, or long segments with few words), with and without voice detection, and keeps the version with more words. Filters: known hallucinated lines are removed ("In this video, I will show you..."), decoder loops are collapsed (a phrase of 3+ words repeated 3+ times, or one word repeated 4+ times, plus a broken-off partial copy), music marks become "♪ Song (words omitted)", and song lines the preacher quotes ("He sang a song with these lines.") are replaced by the same placeholder. The transcript starts at the start of the episode and is trimmed at the end of the sermon only when that end is clear (a sermon closing line followed by prayer, or the closing prayer beginning, followed by later service parts); otherwise the whole episode is published.
On the site: the sermon page s/<slug>.html of a matched episode gets a "View transcript" box and the note "Transcribed from the church's podcast audio by computer". The text is loaded on demand from transcripts/p/<slug>.json.gz by podcast-transcript-view.js. Podcast files are never put in transcripts/c (build_html.py manages that folder). Only episodes matched to an archive entry by exact episode URL, or by the same church, date and title, are published; unmatched episodes (for example West Copake Dec 6, 2026, "A Psalm of Majesty 12.6.26") are transcribed and kept unpublished. sermon_index.json is only read.
Flags in enrichment/pilot_config.json: "enable_podcast_transcripts" (master switch for the nightly job), "podcast_transcripts_publish" (show on sermon pages; both must be true), "podcast_transcripts_repair", "podcast_transcripts_churches" ({"west-copake-reformed-church": true}; add another church here and in CHURCH_FEEDS in scripts/podcast_transcripts_lib.py), "podcast_transcripts_nightly_max" (episodes per window, 8).
Data: enrichment/podcast_audio_sources.json (feed episodes and matches), enrichment/podcast_transcripts_state.json (status, trim and filter decisions per episode), enrichment/podcast_transcripts/<key>.json (raw first pass and repair spans), enrichment/podcast_transcripts/logs/.
Code: scripts/podcast_transcripts_lib.py, scripts/podcast_transcripts_job.py (refresh / plan / run / publish / status), scripts/podcast_transcripts_site.py (adds or removes the page boxes after each build), scripts/podcast-transcript-view.js, scripts/podcast_transcripts_test.py, scripts/podcast_transcripts_nightly.sh. scripts/build_html.py ends with a call to podcast_transcripts_site.py, so the 2 AM transcripts_run.py publish and any rebuild keep the podcast boxes.
Nightly: scripts/podcast_transcripts_nightly.sh, windows 11:00 PM-1:15 AM and 2:40 AM-5:30 AM ET. Lock file /workspace/podcast-transcripts-pilot/podcast_transcripts.lock. It stops starting episodes in time to publish before the window ends, and publishes (build, tests, commit, pull --rebase, push) at the end of the window if the site changed. It never publishes between 1:20 and 2:35 AM. New episodes first, then the backlog newest first. mp3 and wav files are deleted after each episode.
### Turn it off
Set "podcast_transcripts_publish": false (hide from the site) and/or "enable_podcast_transcripts": false (stop the nightly job) in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html) and push the site repo. The build removes the podcast boxes, podcast-transcript-view.js and transcripts/p/. With the flags off every site file is byte-identical to before this feature, apart from the build time (verified 2026-12-15 by hashing every site file against the previous commit).
### Full undo of the code
Copy backups/podcast-transcripts-2026-12-15/build_html.py back to scripts/build_html.py and backups/podcast-transcripts-2026-12-15/enrichment/pilot_config.json back to enrichment/pilot_config.json (or just delete the five podcast_transcripts / enable_podcast_transcripts lines; keep other workers' later flags). Delete scripts/podcast_transcripts_lib.py, scripts/podcast_transcripts_job.py, scripts/podcast_transcripts_site.py, scripts/podcast-transcript-view.js, scripts/podcast_transcripts_test.py and scripts/podcast_transcripts_nightly.sh. The data files enrichment/podcast_audio_sources.json, enrichment/podcast_transcripts_state.json and enrichment/podcast_transcripts/ can stay; nothing reads them once the code is gone. Rebuild, copy the main page to the site as index.html, and push. Remove this section and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html.

## Clickable preacher names (flag link_preacher_names, added 2026-12-15)
What it does: wherever a sermon shows its preacher, the name links to that preacher's section on the preachers page (preachers.html#<slug>, the same anchor the preachers page already uses), but only when that section exists. This covers the main list, Bible passages, calendar, church pages (recent sermons and the full list), the Reformed standards page, page-search results, series pages and song pages. Sermon pages already linked the preacher in their meta line (sermon_pages.py); that link is unchanged. Names with no section (dates, "Pastor Panel", series titles and other non-name values) stay plain text. No name text is changed, and first-name-only preachers are not merged (they link to their own church-specific section, e.g. #ron-hamilton-reformed-church). Links use the normal link colour with a subtle dotted underline and work on iPhone; a click on a preacher link does not trigger anything else on the card.
The mapping comes from the preachers.html data of the same build (each preacher's "listed as" variants; first-name-only entries are matched per church). Apostrophes are compared loosely (' and ’), as the preacher pages do.
preachers.html: when opened with a #hash (fresh load or hash change), the preacher's section opens as before, and preacher-links.js now scrolls that heading into view when it would sit in the lower part of the screen (mainly on phones) and highlights it with the soft background colour.
How: scripts/preacher_links.py runs as the LAST step of scripts/build_html.py, after the podcast-transcript step, so the podcast "View transcript" boxes are kept. It writes the static links into church, series and song pages and adds preacher-links.js plus one script tag (marked <!--plinks-->) to every page except counting.html and google83fbca4f7fc95e7a.html. preacher-links.js links the names on pages drawn by JavaScript after they are drawn or redrawn. No separate data file. sermon_index.json is only read.
Flag: "link_preacher_names" in enrichment/pilot_config.json (default on when missing; it also needs enable_preacher_pages).
Verified 2026-12-15: with the flag false, a rebuild after a build with the flag on gave every site file byte-identical to the flag-off build, apart from the build time, and preacher-links.js was removed.
### Turn it off
Set "link_preacher_names": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html) and push the site repo.
### Full undo of the code
Copy backups/preacher-links-2026-12-15/build_html.py back to scripts/build_html.py and remove the "link_preacher_names" line from enrichment/pilot_config.json. Delete scripts/preacher_links.py. Rebuild, copy the main page to the site as index.html, and push. Remove this section and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html.


## Description fills: blank preacher / scripture / sermon title from full YouTube descriptions (flag enable_description_fills, added 2026-12-15, approved by Tom)
What it does: enrichment/description_fills.json fills a sermon_title, scripture or pastor that is still blank after every other layer (archive value, bulletin details, exact-dates fills; a correction still wins) with a value stated explicitly in the video's full YouTube description. The descriptions come from enrichment/api_metadata.json (YouTube Data API v3 videos.list, fetched 2026-12-15; the key is read from the environment variable YOUTUBE_API_KEY only and was never written to disk; no API calls are made by the build or the compile script). scripts/description_fills_compile.py builds the overlay (each value records the description line it came from; first-name-only and doubtful preachers, unreadable passages and non-sermon uploads are dropped and counted in "dropped"). scripts/build_html.py applies it to in-memory copies right after the exact-dates overlay; Hopkins entries are never changed. sermon_index.json is never modified. Result at launch: 49 values on 48 entries (scripture 39, sermon title 6, preacher 4; Hope Community Church (Lowell) and 1 Rehoboth).
### Turn it off
Set "enable_description_fills": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html) and push the site repo. With the flag off every site file is byte-identical to before this feature apart from the build time (verified 2026-12-15: flag-off build compared with the previous commit; only the "Page built" time differed).
### Full undo of the code
Copy backups/description-fills-2026-12-15/build_html.py back to scripts/build_html.py (or delete the block headed "description fills overlay"; keep other workers' later changes) and remove the "enable_description_fills" line from enrichment/pilot_config.json. Delete scripts/description_fills_compile.py. enrichment/description_fills.json and the api_*.json files can stay; nothing reads them once the flag is off. Rebuild, copy the main page to the site as index.html, and push. Remove this section (both copies) and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html.

## Cross-network preacher links (flag link_preachers_cross_network, added 2026-12-15)
What it does: on preachers.html, when a preacher's section is open, a preacher whose normalized full name is also a full-name preacher on the Catalyst preachers page gets a link "Also on Catalyst Sermons (N sermons) →" to https://reformedsermonarchive.org/catalyst-sermons/preachers.html#<their slug>. N is that preacher's regular sermon count on the other network. Names are matched on letters only (case, spaces and punctuation ignored), the same normalization the preachers pages use. First-name-only entries ("Pastor Ron") are never matched, and nothing is linked when a name is ambiguous. Requested by Tom because Branson Parler's home church is in Catalyst and he guest-preached in Harvest.
How: scripts/preacher_links.py cross_run() runs at the end of scripts/build_html.py, after the preacher-name links. It reads both networks' preachers.html data (this site's folder and /workspace/catalyst-sermons-site), writes preacher-xnet.js (separate file holding the matches) and adds one script tag (marked <!--xnet-->) to preachers.html. No other page changes. sermon_index.json is only read.
Flag: "link_preachers_cross_network" in enrichment/pilot_config.json (default on when missing; also needs enable_preacher_pages). Independent of link_preacher_names.
Verified 2026-12-15: with the flag false, a rebuild after a build with the flag on gave every site file byte-identical to the previous commit's build apart from the build time, and preacher-xnet.js was removed.
### Turn it off
Set "link_preachers_cross_network": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html) and push the site repo.
### Full undo of the code
Remove the cross-network block at the end of scripts/build_html.py (headed "Cross-network preacher links") and the "link_preachers_cross_network" line from enrichment/pilot_config.json. If the clickable preacher names feature is also removed, delete scripts/preacher_links.py; otherwise keep it. Rebuild, copy the main page to the site as index.html, and push (the build no longer writes preacher-xnet.js; delete /workspace/harvest-sermons-site/preacher-xnet.js if it remains). Remove this section and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html.

## Worship songs from YouTube (flag enable_api_songs, added 2026-12-15)
What it does: fills song lists (titles only) for services with none, from enrichment/api_songs.json (compiled by /workspace/api-metadata-work/api_songs_compile.py from already-fetched YouTube playlists and descriptions; Rehoboth playlists, South Blendon descriptions). The block headed "api songs overlay" in scripts/build_html.py adds them to the songs map only for videos with no list, before the corrections overlay; Hopkins and New Era are skipped. sermon_index.json is not modified.
### Turn off
Set "enable_api_songs": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py), copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html, and push. With the flag off the output is byte-identical to before (verified 2026-12-15) apart from the build time; song pages that only existed for these songs are removed by the build.
### Full undo of the code
Copy backups/api-features-2026-12-15/build_html.py back (or delete the "api songs overlay" block; keep other workers' later changes), remove the flag line, rebuild and push. enrichment/api_songs.json can stay. Do not touch google83fbca4f7fc95e7a.html or counting.html.

## "Jump to sermon" from YouTube chapters (flag enable_chapter_sermon_starts, added 2026-12-15)
What it does: adds sermon start times from explicit "Message"/"Sermon" chapters (enrichment/chapter_sermon_starts.json, compiled by /workspace/api-metadata-work/chapter_starts_compile.py) to the timestamps map passed to the sermon pages, only where no sermon time exists; an existing detector time wins and conflicts go to enrichment/chapter_sermon_starts_conflicts.json. Code: the block starting "if _cfg_ex.get('enable_chapter_sermon_starts')" in scripts/build_html.py, and the PC.TS line in scripts/site_extras.py (identical copy in the Catalyst scripts folder) now also accepts this flag.
### Turn off
Set "enable_chapter_sermon_starts": false in enrichment/pilot_config.json, rebuild, copy the main page, push. Output with the flag off is byte-identical apart from the build time (verified).
### Full undo of the code
Delete that block from build_html.py and restore the PC.TS line in site_extras.py from backups/api-features-2026-12-15/site_extras.py (keep the two site_extras.py copies identical; only after also undoing it on Catalyst). Remove the flag line, rebuild, push.

## Review-only files: playlist series candidates and missing channel videos (flags enable_playlist_series and enable_missing_services, both false; added 2026-12-15)
What it does: nothing on the site. The flags exist in the config set to false and no build code reads them; the data files are enrichment/playlist_series_candidates.json and enrichment/missing_services_candidates.json (review copies in /workspace/api-metadata-work/series_review.* and missing_services_review.*). Output is byte-identical with them present.
### Undo
Remove the two flag lines from the config and delete the two enrichment files if wanted. No rebuild needed.

## Reviewed sermon transcripts published in full (flag publish_reviewed_sermon_transcripts, added 2026-12-16)
What it does: publishes the 17 owner-reviewed Hopkins transcripts (Tom's PC captions, 2020-04-21 Romans sermon recordings) that the music filter held back as "whole-service transcript without music marks". They are published in full, from the start of the recording, with no trimming, and spoken hymn quotes stay as spoken text. Approved by Tom on 2026-12-16: "These are just quotes, not songs. Publish them all."
Data: enrichment/reviewed_sermon_transcripts.json (own file; lists the 17 ids with church, date and title).
Code: scripts/service_timestamps.py, Run.__init__ (reads the list only when the flag is true) and Run.filter_videos (a listed id that is an untagged whole-service transcript skips the trim/hold step; every other video goes through the unchanged rule). Later builds, including the 2 AM transcripts run and the Monday routine, keep them published because the list is read on every build.
Ids: 3SasVSB-NPo, 59MpD4l-kmg, 8fFFs-Ysm9w, 9UDiDkpr7z8, BhQ6l8ysig8, Fk1mCPq6owU, G-xN-OUwheI, HlrcgcuOOBQ, NruvGGP3mWI, PLsC6AQzrWw, PwtJId3heFI, QEAhv8F3ePk, RMnwDFvdziE, Twh-TNaVq6k, UquKKrqVk_g, VY7-cpVW2Dk, XIu99nyhfhY.
Still held (not in the list): 0SB0z20arRc, CN-v4ZkQD_g, TUg-sn-we3g, YshDFKuG1HA, aj0WO19dw8g, ehfZ2oyRgEI, p3fMsdwDfBI (Hopkins), T9shDN6JwS0 (North Blendon), _NgpE7ocIJw (Harlem).
### Turn off
Set "publish_reviewed_sermon_transcripts": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py), copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html, and push. The 17 transcripts/c/<id>.json.gz files are removed by the build and the 17 sermon pages lose "View transcript" again. With the flag off, output is byte-identical to before this feature (verified 2026-12-16) apart from the build time.
### Full undo of the code
Copy backups/reviewed-sermon-transcripts-2026-12-16/service_timestamps.py back over scripts/service_timestamps.py, remove the "publish_reviewed_sermon_transcripts" line from enrichment/pilot_config.json, rebuild, copy the main page, and push. enrichment/reviewed_sermon_transcripts.json can stay (nothing reads it once the code is gone). Backups of the site and data from before this feature are in backups/reviewed-sermon-transcripts-2026-12-16/ (site_before.tgz). Remove this section and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html. sermon_index.json is not modified.

## Owner-supplied sermon bounds (flag publish_owner_sermon_bounds, added 2026-12-16)
What it does: publishes transcripts that were held back, trimmed to a start time Tom supplied by hand, and ending at the closing-prayer end already stored for that recording, before the closing song.
Data: enrichment/owner_sermon_bounds.json.
Code: scripts/service_timestamps.py reads the file only when publish_owner_sermon_bounds is true, and applies those bounds after the cached-caption check.
Supplied so far:
- 0SB0z20arRc Hopkins 2026-02-22 The Trinity, start 31:00 (Tom, 6:44 AM ET)
- p3fMsdwDfBI Hopkins 2026-03-01 God the Father, start 47:05 (Tom, 6:46 AM ET)
- TUg-sn-we3g Hopkins 2026-03-29 God's Son, Our Lord, start 28:00 (Tom, 6:47 AM ET)
- YshDFKuG1HA Hopkins 2026-04-12 Suffering Servant, start 45:15 (Tom, 6:48 AM ET)
### Turn off
Set "publish_owner_sermon_bounds": false in enrichment/pilot_config.json, rebuild, copy harvest-network-sermons.html to the site index, and push. Those transcripts go back to being held back.
### Full undo of the code
Copy backups/owner-sermon-bounds-2026-12-16/service_timestamps.py back over scripts/service_timestamps.py and restore backups/owner-sermon-bounds-2026-12-16/pilot_config.json if the flag should go too. Delete enrichment/owner_sermon_bounds.json if wanted. Rebuild and push. Do not touch google83fbca4f7fc95e7a.html or counting.html. sermon_index.json is not modified.

## Audio transcripts for captions-off Harvest videos (flags enable_audio_transcripts, audio_transcripts_publish, audio_transcripts_daily_cap, audio_transcripts_skip_churches; added 2026-12-16)
What it does: nothing on the site. Approved by Tom 2026-12-16 6:41 AM ET ("Set up a way to transcribe where captions are off ... Your computer will transcribe to fill the holes"; "Just don't get in trouble with YouTube blocking us"). scripts/audio_transcripts_job.py builds a queue of Harvest videos already recorded with captions off (enrichment/caption_status.json state "none", or Tom-PC results with state "none"), downloads the public audio with yt-dlp (its own venv /workspace/audio-transcripts/ytdlp-venv; --no-cookies, no browser cookies, --proxy "", --limit-rate 500K, --sleep-requests 4, zero retries, one video at a time, 4-10 min random pause between videos), transcribes with faster-whisper medium.en int8 + the repair pass (the podcast job's worker, /workspace/podcast-transcripts-pilot/stt-venv), measures music acoustically in 5 s windows, deletes the audio, and stores raw data. It never runs while the caption run or the podcast job is running, and downloads only 5:45 AM-10:45 PM ET.
YouTube safety: before each download it checks the shared cooldown in enrichment/transcripts_state.json (the caption fetcher's). On 429 / "Sign in to confirm you're not a bot" / IpBlocked / similar it stops at once, registers the block in that same state with transcripts_run.register_block (so the caption fetcher pauses too), records it in audio_transcripts_state.json, and does not download again that day. Never --ignore-block-cooldown, never another location.
Flags (absent or false = off; no build code reads them, so the site output is byte-identical): enable_audio_transcripts (master switch for unattended runs; --pilot allows one supervised run while off), audio_transcripts_publish (reserved; no site step exists yet), audio_transcripts_daily_cap (default 3, hard max 6), audio_transcripts_skip_churches (Bentheim is always skipped).
Data (own files; sermon_index.json is only read): enrichment/audio_transcripts_queue.json, enrichment/audio_transcripts_state.json, enrichment/audio_transcripts/<video id>.json. Logs: /workspace/audio-transcripts/logs.
Pilot: a5T9WAYLUy8 (Hopkins 2026-12-13), transcribed 2026-12-16, not published.
### Turn off
Set "enable_audio_transcripts": false in enrichment/pilot_config.json (default). Remove any routine that calls scripts/audio_transcripts_daily.sh. Nothing to rebuild.
### Full undo
Restore backups/audio-transcripts-2026-12-16/pilot_config.json (or delete the four audio_transcripts flag lines), delete scripts/audio_transcripts_job.py and scripts/audio_transcripts_daily.sh, delete enrichment/audio_transcripts_queue.json, enrichment/audio_transcripts_state.json and enrichment/audio_transcripts/, and optionally /workspace/audio-transcripts. If a block was ever registered by this job, enrichment/transcripts_state.json will show "last_block_source": "audio_transcripts"; leave the cooldown to expire. Remove this section and the FEATURES.md entry. Do not touch google83fbca4f7fc95e7a.html or counting.html. sermon_index.json is not modified.

## Approved audio transcripts on sermon pages (flag audio_transcripts_publish; added 2026-12-16)
What it does: shows the reviewed audio transcript of a5T9WAYLUy8 (Hopkins, Dec 13, 2026, "Your Kingdom Come", sermon 38:12 to 1:22:14) on https://reformedsermonarchive.org/harvest-sermons/s/a5T9WAYLUy8.html with the note "Transcribed from the church's video audio by computer". Tom reviewed it and said "Transcript looks good." (2026-12-16).
Data: enrichment/approved_audio_transcripts.json (own file; the exact reviewed text from /workspace/hopkins-2026-12-13-sermon-from-audio.txt without its header lines, plus start, end and timeline).
Code: scripts/audio_transcripts_site.py and scripts/audio-transcript-view.js; scripts/build_html.py calls audio_transcripts_site.py right after the podcast-transcripts step. Site files: transcripts/a/<video id>.json.gz, audio-transcript-view.js, and the marked block <!--atx-->...<!--/atx--> plus the viewer script tag on the sermon page.
Only videos with "approved": true in the approved file are shown. enrichment/audio_transcripts/*.json (raw generated transcripts) are never published by this step. enable_audio_transcripts stays false and no daily audio run is scheduled.
### Turn off
Set "audio_transcripts_publish": false in enrichment/pilot_config.json, rebuild (cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py), copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html if it changed, commit and push. The build removes transcripts/a/, audio-transcript-view.js and the box on the sermon page. With the flag off, output is byte-identical to before this feature (verified 2026-12-16) apart from build timestamps.
### Full undo of the code
Copy backups/audio-transcripts-publish-2026-12-16/build_html.py back over scripts/build_html.py, delete scripts/audio_transcripts_site.py and scripts/audio-transcript-view.js, remove the "audio_transcripts_publish" line (or set it false), rebuild, copy the main page, commit and push. enrichment/approved_audio_transcripts.json can stay. Backups of the files from before this feature are in backups/audio-transcripts-publish-2026-12-16/. Remove this section and the FEATURES.md entry if wanted. Do not touch google83fbca4f7fc95e7a.html or counting.html. sermon_index.json is not modified.

## Correction link opens a page instead of an e-mail (changed 2026-12-16, still under flag enable_corrections_link)
What changed: with Tom's approval (2026-12-16, t208u), "Send a correction" no longer uses a mailto: link, which made Windows ask which app to open and did not work for people without a desktop mail program. The link now opens correction.html on the same site (../correction.html from s/, churches/ and songs/). That page shows reefpenguin45+corrections@mail.grokbot.com as text with a "Copy address" button, and asks the visitor to send the correction from the email they already use and say what is wrong and what it should say instead. The church, sermon title, date and record id that the mailto subject/body used to carry are passed in the URL (?church=&title=&date=&rec=, all optional) and shown on the page as text. No form, no new service. The corrections address, rules, inbox and overlay are unchanged.
Code: pages_common.py (corr_link builds the page link; new CORR_PAGE and corr_page), sermon_pages.py (passes prefix='../'), site_extras.py (writes correction.html when enable_corrections_link is on, removes it when off). build_html.py (Harvest) / build_site.py (Catalyst) needed no change: they call corr_link() with no context, so the main page links to correction.html. pages_common.py, sermon_pages.py and site_extras.py are identical copies in both networks.
### Turn it off
Set "enable_corrections_link": false (in enrichment/pilot_config.json), rebuild and push. The links disappear and correction.html is removed.
### Go back to the old mailto link
Copy backups/correction-page-2026-12-16/pages_common.py, sermon_pages.py and site_extras.py back over scripts/ in BOTH networks, delete correction.html from the site repo(s), rebuild (Harvest: cd /workspace/harvest-sermons && venv/bin/python scripts/build_html.py, then copy harvest-network-sermons.html to /workspace/harvest-sermons-site/index.html; Catalyst: cd /workspace/catalyst-sermons && venv/bin/python scripts/build_site.py), commit and push. Those backups are from just before this change, so later edits to those three files would be lost; check their dates first.


## Withhold transcripts that still contain sung words (flag withhold_lyric_transcripts; added 2026-12-16)
What it does: keeps listed Harvest caption transcripts off the site when music hiding left sung words in the published copy. The list is enrichment/withheld_lyric_transcripts.json. Originals stay on disk. Added 2026-12-16 after the work-computer caption file harvest_captions_work_2026-12-16.json was ingested and 7 full-service Hopkins transcripts were published with leftover lyrics.
Listed: URJyPkvQM4E, 1L7_m7PMS_Y, nnFypuc4_zk, XRDLeDNlUXs, kKSZ6uxaq3I, 3nY8pl7qOSM, FameXIN8iDk.
Undo: set withhold_lyric_transcripts to false in enrichment/pilot_config.json, or copy backups/withhold-lyric-leaks-2026-12-16/service_timestamps.py back over scripts/service_timestamps.py and restore backups/withhold-lyric-leaks-2026-12-16/pilot_config.json. Delete enrichment/withheld_lyric_transcripts.json if wanted. Rebuild and push. Do not touch google83fbca4f7fc95e7a.html or counting.html. sermon_index.json is not modified.
