# Git Changelog Generator

Auto-generate changelogs from conventional commits. GitHub Action.

```yaml
- uses: DrGalio/git-changelog-generator@v1
  with:
    from: 'v1.0.0'
    output: 'CHANGELOG.md'
```

Supports: feat, fix, docs, refactor, perf, chore.
