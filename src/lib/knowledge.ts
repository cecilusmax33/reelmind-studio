// Curated reference knowledge that powers the Retrieval-Augmented-Generation
// (RAG) pipeline for each studio agent. In production these would be the
// extracted text of the uploaded PDFs; here they are hand-written knowledge
// bases covering the same ground so every agent works fully offline and
// instantly, with or without an external LLM key configured.

export const PREMIERE_MANUAL_PART1 = `
ADOBE PREMIERE PRO — CORE WORKFLOW GUIDE (PART 1 OF 3): SETUP & EDITING FUNDAMENTALS

1. Project Setup & Ingest
Create a new project, choose a scratch disk with fast storage, and set your sequence
preset to match your camera footage (resolution, frame rate, codec). Use the Media
Browser to ingest footage without duplicating files, and organize bins by shoot day,
camera, or scene for fast retrieval.

2. Essential Keyboard Shortcuts
- I / O: Set in and out points on a clip.
- C: Razor / Cut tool for splitting clips on the timeline.
- V: Selection tool.
- Q / W: Ripple trim previous/next edit to playhead.
- Ctrl/Cmd+K: Add an edit at the playhead.
- Shift+3: Match frame.
- Ctrl/Cmd+M: Open Export Settings.

3. Editing Fundamentals
Use three- and four-point editing to place clips precisely on the timeline. Ripple
edits shift all downstream clips; roll edits adjust the cut point between two clips
without changing overall duration. J-cuts and L-cuts (split edits) overlap audio and
video from adjacent clips to make dialogue-driven scenes feel natural.
`;

export const PREMIERE_MANUAL_PART2 = `
ADOBE PREMIERE PRO — CORE WORKFLOW GUIDE (PART 2 OF 3): COLOR, AUDIO & GRAPHICS

4. Color Correction & Grading with Lumetri
Apply the Lumetri Color panel per clip or with adjustment layers for grouped looks.
Start with Basic Correction (white balance, exposure, contrast, shadows/highlights),
then use Creative for LUTs and stylized looks, Curves for fine control, and Color
Wheels for split-toning shadows/midtones/highlights. Use Scopes (Waveform, Vectorscope)
to keep skin tones and exposure broadcast-safe.

5. Audio Mixing
Use the Essential Sound panel to categorize clips as Dialogue, Music, SFX, or Ambience.
Apply auto-ducking so music drops under dialogue automatically. Use the Loudness
Radar or Essential Sound "Loudness" target of around -14 LUFS for online delivery, or
-24 LUFS for broadcast.

6. Titles, Motion Graphics & the Essential Graphics Panel
Use the Essential Graphics panel and Text tool for lower thirds and titles. Motion
Graphics templates (MOGRTs) from After Effects can be dropped directly onto the
timeline and customized without leaving Premiere.

7. Multicam Editing
Sync multiple camera angles by audio waveform or timecode, create a multicam source
sequence, then cut live between angles using the number keys while watching the
multicam monitor.
`;

export const PREMIERE_MANUAL_PART3 = `
ADOBE PREMIERE PRO — CORE WORKFLOW GUIDE (PART 3 OF 3): PERFORMANCE, EXPORT & TROUBLESHOOTING

8. Performance Tips
Create Proxy media for large 4K/8K or RAW footage to edit smoothly on modest hardware,
then switch back to full-resolution media before final export. Use Render and Replace
for effect-heavy sequences, and clear the Media Cache periodically.

9. Exporting & Delivery
Use the Export Settings (Ctrl/Cmd+M) and match format to destination: H.264 for web,
ProRes/DNxHR for mastering and further post, and use Media Encoder to queue multiple
exports/renders in the background while you keep editing.

10. Troubleshooting Common Issues
- Dropped frames on playback: lower playback resolution or create proxies.
- Audio out of sync: re-link media or check the sequence frame rate matches source.
- Crashes on export: disable GPU acceleration temporarily, update GPU drivers, or
  export in segments (queue via Media Encoder) to isolate the problematic section.
`;

export const RESOLVE_MANUAL = `
DAVINCI RESOLVE 17 — BEGINNER'S GUIDE

1. The Page-Based Workflow
Resolve is organized into pages along the bottom: Media (ingest & organize), Cut
(fast turnaround editing), Edit (full-featured NLE timeline), Fusion (visual
effects/compositing), Color (grading), Fairlight (audio post), and Deliver (export).
Move left to right as your project matures from ingest to final render.

2. Media & Organizing Footage
Import footage on the Media page, add clips to Power Bins for reuse across projects,
and apply metadata/keywords for fast searching. Use Smart Bins to auto-collect clips
matching rules (e.g., camera, keyword, reel).

3. Cutting on the Edit Page
Use the Source Tape mode to scrub through all bin clips as one continuous stream.
Standard shortcuts: I/O for in/out, B for Blade edit mode, A for Selection, and the
Trim Edit mode ("T") for adjusting cut points frame-accurately. Use the Cut page's
two-timeline design (Storyline + full timeline) for very fast rough cuts.

4. Color Grading Fundamentals
Every node in the Color page is a discrete step. Use Serial nodes for a top-to-bottom
grade order (balance -> creative look -> vignette), Parallel nodes to blend multiple
looks, and Layer nodes for compositing mattes. Use qualifiers (HSL/RGB) and Power
Windows to isolate skin tones or the sky for secondary corrections. The Color Match
and Shot Match tools automatically balance shots from the same scene.

5. Fusion for Visual Effects
Fusion uses a node-based compositing graph rather than layers. Common nodes:
MediaIn/MediaOut, Merge (compositing two layers), Transform, and Delta Keyer /
Ultra Keyer for green-screen keying. Track motion with the Planar Tracker node before
adding text or graphics that need to follow a moving subject.

6. Fairlight Audio Post
Fairlight offers a full mixing console per track with EQ, compression, and de-noise
(Fairlight FX). Use the Normalize Loudness tool to hit delivery targets automatically
(e.g., -14 LUFS for streaming, -23/-24 LUFS EBU R128 for broadcast).

7. Collaboration
Resolve supports multi-user collaboration via a PostgreSQL-backed Project Server so
editors, colorists, and sound mixers can work on the same timeline simultaneously with
bin locking to avoid conflicts.

8. Delivering Your Project
On the Deliver page choose a render preset (YouTube, Vimeo, DCP, custom) and use
Render Queue to batch multiple outputs. For a fast proxy workflow, generate Optimized
Media / Proxy at half or quarter resolution while editing on modest hardware.

9. Keyboard & Performance Tips
Toggle the Cinema Viewer with Shift+F for a distraction-free client review mode.
Enable GPU-accelerated debayer for RAW footage in Project Settings for smoother
playback. Use "Optimized Media" for heavily compressed or RAW camera formats.

10. Common Beginner Mistakes
Grading in a non-color-managed timeline can produce inconsistent looks across
displays — turn on DaVinci Resolve Color Management (Project Settings > Color
Management) early. Forgetting to render in/out (not full timeline) wastes export
time — set the Render Settings to "In/Out Range" while testing.
`;

export const FILMMAKER_MEETUP_INFO = `
FILMMAKER MEETUP & COMMUNITY INFO GUIDE

1. Monthly Meetup Format
Local filmmaker meetups typically run 90 minutes: 20 minutes of networking, a 30-minute
featured screening or workshop segment (e.g., "Lighting on a budget", "Editing rhythm
for trailers"), a 20-minute Q&A/panel, and a closing 20 minutes of open networking and
gear swap talk.

2. Where to Find Meetups
Search Meetup.com and Eventbrite for "filmmaker meetup", "indie film collective", or
your city name + "filmmakers". Local film commissions and university film programs
often host free public events. Discord servers for editing software (Premiere, Resolve,
Final Cut) run virtual watch-parties and critique nights weekly.

3. Film Festivals Worth Networking At
Regional festivals (e.g., Austin, Sundance satellite events, Slamdance, local 48-Hour
Film Project chapters) are excellent for meeting collaborators. Bring a one-page
portfolio/reel QR code and business cards.

4. Building Your Crew
Typical crew roles to recruit for a short film: Director, DP/Cinematographer, Gaffer,
Sound Recordist, Production Designer, 1st AD, Editor, Colorist. Crew-finding boards:
Stage 32, ProductionHUB, Mandy.com, and local Facebook "Film Crew" groups.

5. Pitching & Feedback Etiquette
When sharing a cut at a meetup, lead with logline + runtime + what kind of feedback you
want (pacing, story, technical). Keep feedback sessions structured: 2 minutes silence
after the screening before comments, "I" statements, and always separate story notes
from technical/post notes.

6. Funding & Resources
Local arts councils, Seed&Spark, and Kickstarter are common ways indie filmmakers in
these communities fund short films. Many meetup groups maintain a shared gear library
(cameras, lighting kits, sliders) members can borrow for a returnable deposit.

7. Online Communities to Join
r/editors, r/filmmakers, the Blender/Resolve/Premiere Discords, and No Film School's
community threads are active hubs for troubleshooting, feedback, and job leads.

8. Etiquette for Newcomers
Introduce your specialty and one recent project when you arrive, offer to help crew
before asking others to crew for you, and follow up within a week with anyone you want
to collaborate with — momentum fades fast in volunteer indie circles.
`;

export const SCRIPT_COVERAGE_GUIDE = `
AI SCRIPT COVERAGE — INDUSTRY STANDARD FRAMEWORK

Coverage is a structured evaluation of a screenplay used by studios, agencies, and
producers to quickly triage submissions. A standard coverage report includes:

1. Logline — one or two sentence summary of protagonist, goal, and central conflict.
2. Genre & Comparable Titles ("comps") — 2-3 produced films/shows with similar tone or
   audience to contextualize marketability.
3. Synopsis — a one-page, spoiler-inclusive summary of the plot from beginning to end.
4. Strengths — what's working: voice, structure, a distinct hook, efficient dialogue,
   visual storytelling, strong theme.
5. Weaknesses — pacing issues, underdeveloped characters, unclear stakes, redundant
   scenes, unearned emotional beats, third-act sag.
6. Character Analysis — is the protagonist active and driving the story, do they have
   a clear want vs. need, is the antagonist/opposing force sufficiently strong.
7. Structure Analysis — checks against the three-act (or five-act) structure: inciting
   incident typically by page 10-12, midpoint reversal near the middle, all-is-lost
   beat before the climax, and a satisfying resolution.
8. Dialogue & Voice — is dialogue distinct per character, is there too much exposition
   ("on the nose" dialogue), does the tone match genre expectations.
9. Marketability — budget scale implied by the writing (locations, VFX, cast size),
   target audience, and awards/festival vs. commercial potential.
10. Overall Rating — one of: RECOMMEND, CONSIDER, or PASS, with a one-line justification.

Pacing heuristics: feature screenplays run ~90-120 pages (roughly one page per minute
of screen time). A script that spends more than 15 pages on setup before an inciting
incident, or repeats the same conflict beat three or more times without escalation,
is usually flagged for pacing notes. Scripts with a very high ratio of INT. slug lines
to EXT. slug lines may read as visually flat and benefit from more dynamic locations.
`;

export const PDF_BUDDY_INTRO = `
PDF BUDDY — DOCUMENT Q&A ASSISTANT

PDF buddy answers questions using only the documents in your Studio Library (uploaded
manuals, scripts, call sheets, or contracts) plus these built-in reference manuals:
Adobe Premiere Pro workflow guide, DaVinci Resolve 17 beginner's guide, the filmmaker
meetup/community info guide, and the script coverage framework. Upload your own PDF or
text files on the Documents page and PDF buddy will index them automatically so you can
ask things like "What does page 2 of my contract say about revisions?" or "Summarize
this shot list."
`;

export function chunkText(text: string, maxChunkChars = 700): string[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    if ((current + "\n\n" + para).length > maxChunkChars && current.length > 0) {
      chunks.push(current.trim());
      current = para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  // Guard against any single paragraph being far larger than the limit.
  return chunks.flatMap((chunk) => {
    if (chunk.length <= maxChunkChars * 1.5) return [chunk];
    const parts: string[] = [];
    for (let i = 0; i < chunk.length; i += maxChunkChars) {
      parts.push(chunk.slice(i, i + maxChunkChars));
    }
    return parts;
  });
}
