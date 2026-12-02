---
applyTo: ".agents/skills/**,.agents/config.toml,.claude/skills/**"
description: Registration, naming, and Claude Code links for repo-local ss-* skills
---

# Repo-local skills

* Samui-specific assistant skills live in `.agents/skills/` and use the `ss-*` prefix. Every direct child folder matching `.agents/skills/ss-*/SKILL.md` MUST be treated as available to assistant conversations in this repository.
* `.agents/config.toml` MUST keep repo-local skill registration pattern-based (`available = [".agents/skills/ss-*"]`) rather than listing individual skill folders. A new `.agents/skills/ss-*` folder with `SKILL.md` then registers itself for future agents.
* Each `ss-*` skill's frontmatter `name` MUST match its folder name, and prompt helpers in that folder SHOULD invoke the same `ss-*` name. See [repo-local skills](../../documentation/repo-local-skills.md).
* Every `.agents/skills/ss-*` skill MUST also have a relative symlink `.claude/skills/ss-<name>` → `../../.agents/skills/ss-<name>`, so Claude Code finds it as a project skill. Create the link in the same change that adds a new `ss-*` skill. `.claude/skills/` is git-ignored, so recreate missing links locally with the command in [project skill links](../../documentation/repo-local-skills.md#project-skill-links).
* Only `ss-*` skills are linked. Other skills under `.claude/skills/` (for example `impeccable`) are separate per-tool installs and MUST NOT be replaced by links.
