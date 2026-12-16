# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/cendelobening/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/cendelobening/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Reads the single `/input/<id>.in` log file and writes `/output/<id>.out`
byte-for-byte, except three sequential redactions: API keys
(`sk_`/`pk_`/`mfk_` + 12 or more token chars) become `[KEY]`, email addresses
become `[EMAIL]`, and 16-digit card numbers (optionally grouped by single
spaces or dashes) become `[CARD]`.

## Approach

- The file is processed as latin1, so every byte round-trips exactly and no
  UTF-8 decode/encode cost is paid; all pattern characters are ASCII, so
  non-ASCII bytes can never be part of a match.
- Cheap `includes` guards skip a pass entirely when its trigger character is
  absent.
- The email pass is a hand-written linear scan instead of the reference
  regex: that regex backtracks quadratically on long tokens without `@`
  (base64 blobs, hashes), which dominated the runtime. Scanning `@`
  positions, expanding the maximal local-part run to the left, and resolving
  the domain extent to the right yields exactly the same matches in the same
  order, in linear time.
- Key and card passes use the reference regexes directly; they were already
  fast once the email pass stopped dominating.

## Run

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out` (mode 0644). For local
testing, `INPUT_DIR`/`OUTPUT_DIR` environment variables override the
directories. Node.js standard library only, no dependencies.

---

Built for [make.fun](https://make.fun) · referral `jme44qjv`
