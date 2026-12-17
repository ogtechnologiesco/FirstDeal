# AGENTS.md — FirstDeal

## AI video generation (free tier)

Goal: professional promo/explainer clips for FirstDeal at zero cost.

### Recommended tools (checked Dec 2026)

| Tool | Free allowance | Max res (free) | Watermark | Best for |
|------|---------------|----------------|-----------|----------|
| Google Flow (Veo 3.1 Lite) | 50 credits/day ≈ 5×8s clips | 720p | Optional | Primary generator — best free quality |
| YouTube Create / Shorts (Gemini Omni Flash) | Free daily limit | 720p+ | None reported | Vertical 9:16 clips |
| Dreamina (Seedance 2.0) | 120 credits/day | varies | Yes | Backup / volume |
| Wan 2.2, LTX-2.5 (open source) | Unlimited (local) | 720p–4K | No | Only if 24GB+ GPU available |
| HeyGen | 3 videos/month | <1080p | Yes | Talking-avatar segments |
| CapCut / DaVinci Resolve | Free editor | 4K | No | Stitching clips, captions, music |
| ElevenLabs / CapCut TTS | Free tier | — | — | Voiceover |

Avoid for free work: Runway (125 one-time credits), Kling, Hailuo,
Luma, Sora — trial-only or paid.

### Prompt formula

```
[Camera shot + movement] + [Subject + specific action] +
[Environment + lighting] + [Physical detail] + [Mood / audio]
```

Rules that work everywhere:

1. Lead with the camera: wide/medium/close-up + dolly, orbit,
   tracking, locked-off. Use real cinematography verbs.
2. Physics, not adjectives: "hair settles," "fabric ripples,"
   not "looks realistic."
3. Timeline beats for an 8s clip: `0–2s … 2–4s … 4–8s …`
4. One main action per clip — generate sequences, then edit.
5. Aspect ratio set in-tool: 16:9 web/pitch, 9:16 Shorts/Reels.
6. Iterate; small changes to camera/lighting shift results a lot.

### FirstDeal promo prompt template (16:9)

```
Wide establishing shot, slow dolly push: a small Vienna retail shop
interior at morning light, warm amber tones. A shop owner in her 50s
hands a tablet showing a simple dashboard to a young founder, early
20s, navy hoodie; both nod as a weekly stock report fills the screen.
Natural window light, shallow depth of field, dust motes in the air.
Mood: hopeful, businesslike; soft ambient café hum, no dialogue.
```

Brand palette to reference in prompts: ink navy `#17233b`, warm
paper `#f7f5f0`, amber accent `#e8912d`. Keep scenes honest and
SME-realistic — no startup clichés (laptops on rooftops, etc.).

### Workflow

1. Generate 4–6 clips (8s each) in Google Flow.
2. Stitch + captions + logo endcard in CapCut or DaVinci Resolve.
3. Voiceover: ElevenLabs free tier or CapCut TTS; export 1080p via
   editor upscale.

Free AI video tops out at ~720p / 8s clips — the professional look
comes from the edit, not the generator. For credibility, mix real
screen captures of the prototype with AI-generated b-roll.
