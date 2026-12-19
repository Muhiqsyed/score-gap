# Score Gap

A scorebook reviewer has partial snapshots, not a complete rally log. Score Gap counts the legal rally orders consistent with those checkpoints and exports the observed scores separately from what the model concludes. It never turns a possible order into a claimed record.

## Run on Windows

1. Download and extract this repository.
2. Double-click `dist/index.html` in File Explorer (or open it with Edge, Chrome or Firefox). This is a single offline HTML file; there is no setup, server or install.
3. **Missing rallies** shows 6 orders between 8–8 and 10–10. **With a checkpoint** records 9–8 between those scores and reduces the answer to 3. **After a win** rejects a score entered after 11–9. Edit or add rows, click **Check scorebook**, then click **Download JSON audit**.
4. Open the downloaded JSON in Notepad or VS Code. The source checkpoints are under `observed`. The counts and per-gap point differences are under `inferred`.

## Engineering

Each gap is a grid of score states. A transition adds one point to either side and cannot leave a terminal state. The path counts are integers accumulated by dynamic programming. All observed checkpoints are fixed; count the gaps separately and multiply. Complexity is O((delta A + 1) × (delta B + 1)) states per gap. Uses JS BigInt, with decimal strings at the export boundary.

## Build and verify

With Node.js 20 or later, run `node build.cjs`, then `node --test tests/audit.test.cjs` from this folder. No packages to install. Example audit: `examples/missing-rallies.json`.

## Limits

A single fictional two-player game, race to 11 with a 2-point margin. Supports 2–40 checkpoints and scores from 0–200. Duplicate nonterminal checkpoints add zero rallies. This is not a federation rules implementation, league compliance check, or official scorekeeping system. Counts cover the first through last recorded checkpoint, not the whole match. Data stays in this offline page; refresh restores the sample rather than persisting edits.

AI-assisted portfolio prototype with fictional sample data.

