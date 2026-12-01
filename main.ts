// Entry for make.fun bounty u-hamsyh-send-x-to-hammsyyh-257cec1c ("Send X to
// @hammsyyh_", Node 22, standard library only): it reads POST.json from the
// repository root, checks it names a real X post, and copies it to
// /output/POST.json, where the gate reads it. That is all the program has to
// do. The entry is the post itself: a short video recommending people follow
// @hammsyyh_ for AI agents, Web3 and crypto insights, posted natively on X
// from a public account, its text carrying @hammsyyh_ and one of our make.fun
// play codes. Nothing this program writes about the post is scored.
//
// The POST.json this repository ships before the post goes up holds a
// placeholder address (status/0), so the gate refuses it as it stands.
// Replace it with the real post's address before submitting.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// An X post address, as X's Share button gives it (Copy link): the id is
// digits only, and 0 is the placeholder, never a real post. The /i/web/status
// form X sometimes hands out is the same post, so it passes too.
const POST_URL_RE =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/([1-9][0-9]*)|i\/web\/status\/([1-9][0-9]*))$/;

const postPath = join(BOT_DIR, 'POST.json');
let post: unknown;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

if (
  typeof post !== 'object' ||
  post === null ||
  typeof (post as { url?: unknown }).url !== 'string' ||
  !POST_URL_RE.test((post as { url: string }).url)
) {
  console.error(
    'POST.json does not name a real X post: expected {"url": "https://x.com/<handle>/status/<id>"} with a non-zero numeric id.',
  );
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postPath, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Read back what landed in /output and refuse a copy that differs by even
// one byte: the gate reads the copy, not the source.
if (readFileSync(join(OUTPUT_DIR, 'POST.json'), 'utf8') !== readFileSync(postPath, 'utf8')) {
  console.error('POST.json copy differs from the source; refusing to hand in a mismatched file.');
  process.exit(1);
}

console.log(`handing in post ${(post as { url: string }).url}`);
