# Repo-local skills

Repo-local Samui assistant skills live under `.agents/skills/`.

Every direct child folder whose name starts with `ss-` and contains `SKILL.md` is considered available to assistant conversations in this repository. The registration contract is intentionally pattern-based:

```toml
[skills]
roots = [".agents/skills"]
available = [".agents/skills/ss-*"]
autoregister = true
entrypoint = "SKILL.md"
```

Do not maintain a manual list of individual `ss-*` folders in `.agents/config.toml`. Adding `.agents/skills/ss-example/SKILL.md` should be enough for the skill to be found.

Each skill folder must keep its `SKILL.md` frontmatter `name` equal to the folder name. Prompt helpers inside the folder should invoke that same `ss-*` name so copied assistant prompts and the repository config agree.

## Project skill links

Claude Code loads project skills from `.claude/skills/<name>/SKILL.md`, not from `.agents/skills/`. Each `ss-*` skill therefore has a relative symlink there, which makes it available as `/<name>`:

```text
.claude/skills/ss-review -> ../../.agents/skills/ss-review
```

Add the link in the same change that adds a new `ss-*` skill. `.claude/skills/` is git-ignored, so the links exist only in the local working copy. This command creates every missing link and leaves existing entries alone:

```bash
for d in .agents/skills/ss-*/; do n=$(basename "$d"); [ -f "$d/SKILL.md" ] && [ ! -e ".claude/skills/$n" ] && ln -s "../../.agents/skills/$n" ".claude/skills/$n"; done
```

Run `/reload-skills` in Claude Code afterwards. Only `ss-*` skills are linked. Other skills under `.claude/skills/`, such as `impeccable`, are targeted per-tool installs whose files can differ between agents, so do not replace them with links.

`ss-review` includes assessment of suspected digital relics and implementation of explicitly approved classifications. See [Digital relics](content/digital-relics.md#requesting-a-review) for request wording and the distinction between investigation and an editorial decision.

`ss-video-recovery` handles one broken YouTube or Vimeo video from `npm run thumbnails:verify:list` at a time, in two steps. Step 1 researches the item (archived watch page, uploader, licence terms, surviving copies, alternatives, and sources) and reports options without editing anything. Step 2 runs only after the owner chooses an option: it replaces the video, removes it with a preserved record and a note, or applies an approved relic classification. See [Video thumbnail cache](content/video-thumbnail-cache.md#recovering-broken-videos).
