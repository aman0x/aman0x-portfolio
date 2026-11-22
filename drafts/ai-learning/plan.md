# Learn AI by building inclue models

Started 2026-11-22. Goal: learn how models work by building them from the basics,
each level producing something inclue uses. Follows on from
[train-inclue-model.md](train-inclue-model.md), which is the "useful model" version.

Tracker page: [training/learning-path.html](../../../training/learning-path.html)
(published as an artifact; ticks are stored with the artifact, not in git).

## What data exists (counted 2026-11-22, local `decisions.json` only)

| | Items | Up | Deleted | Regen | Comments | Level changed from auto |
|---|---|---|---|---|---|---|
| animals | 368 | 241 | 119 | 0 | 0 | 0 |
| brands | 78 | 68 | 3 | 3 | 0 | 4 |
| foodguess | 67 | 43 | 20 | 1 | 1 | 0 |
| movies | 32 | 28 | 0 | 4 | 0 | 1 |

- Keep vs delete is real signal (~380 keep / ~140 delete). Start there.
- Difficulty levels are almost all the copied auto guess: needs a labelling pass first.
- No thumbs-down yet. From now on, prefer thumbs-down over delete so rejects carry a reason.

## Rules

- Code in `training/` (Python, own venv `training/.venv`). Data in `sample/training/<date>/`
  (gitignored). Nothing binary in `docs/`.
- Split train / validation / test (70 / 15 / 15) by answer, never by row. Test is opened once per model, at the end.
- One GPU job at a time, `nice`, free VRAM after.
- Each trial is a new numbered file (`trial-001.md`, ...) and a row in
  `.claude/skills/card-clues/references/training.md`.
- Ask before installing anything large (PyTorch counts).
- Always beat a dumb baseline first, and write its number down.

## Level 0: data

1. Board row and this plan.
2. `training/.venv` with numpy, then PyTorch (CUDA) once approved.
3. Pull the online review copy so labels are complete (`scripts/card-clues/stage.mjs`).
4. `scripts/card-clues/export-training.mjs` writes `keep.jsonl` (clue text, kind, category,
   answer, label) split into train / val / test by answer, fixed seed.
5. Read 20 rows by hand. Count classes. Note anything surprising.

## Level 1: keep-or-delete classifier, from zero

Text in, "would the reviewer keep this?" out.

1. Tokenizer by hand: lowercase, split, vocabulary.
2. Bag-of-words vectors.
3. Baseline: always predict "keep". Its accuracy is the number to beat.
4. Logistic regression in numpy with hand-written gradient descent.
5. Same model in PyTorch with autograd; check both agree.
6. One-hidden-layer MLP; plot train vs val loss and see overfitting.
7. Precision and recall on deletes, confusion matrix.
8. Final exam: pick the best model on validation, run it once on test.
9. Use it: score the next batch before review, record trial 001.

## Level 1b: difficulty classifier

1. Labelling pass in the admin: 200 to 300 text clues set to easy / medium / hard by hand.
2. Three-class softmax and cross-entropy.
3. Compare against the auto guess on the same clues.

## Level 2: image scorer

1. CLIP embeddings for every image candidate (one GPU job).
2. Linear head with class weights (few deletes, many keeps).
3. Best of N: pick the top image before review; compare keep rate before and after.

## Level 3: tiny GPT, from scratch

1. Character-level bigram model.
2. Self-attention written by hand.
3. Transformer block, ~10M parameters, trained on TinyStories on the 5060 Ti.
4. Fine-tune on approved inclue clues and sample new ones.

## Level 4: the real clue writer

1. Wait for ~2,000 labels.
2. QLoRA SFT on Qwen3-8B with approved clues.
3. DPO on approve-vs-reject pairs.
4. Blind test: 50 clues from the model vs 50 from today's prompts.

## Level 5: reinforcement learning

1. Vocabulary on inclue: agent = generator, action = art style, reward = keep (1) or delete (0).
2. Bandit for art styles: epsilon-greedy, then Thompson sampling, simulated on past keeps.
3. Reward model: the Level 1 and Level 2 classifiers score outputs (the core of RLHF).
4. GRPO on the Level 4 clue writer, reward model as the judge.
5. Reward hacking check: review the 20 highest-reward clues by hand.

The tracker page also holds a full glossary of AI terms.
