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

`ss-review` includes assessment of suspected digital relics and implementation of explicitly approved classifications. See [Digital relics](content/digital-relics.md#requesting-a-review) for request wording and the distinction between investigation and an editorial decision.

`ss-video-recovery` handles one broken YouTube or Vimeo video from `npm run thumbnails:verify:list` at a time, in two steps. Step 1 researches the item (archived watch page, uploader, licence terms, surviving copies, alternatives, and sources) and reports options without editing anything. Step 2 runs only after the owner chooses an option: it replaces the video, removes it with a preserved record and a note, or applies an approved relic classification. See [Video thumbnail cache](content/video-thumbnail-cache.md#recovering-broken-videos).
