import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fallbackMediaUrls, testMediaUrl } from "./test-media-source.mjs";

const script = fileURLToPath(import.meta.url);
const binaries = join(dirname(dirname(script)), "apps", "desktop", "src-tauri", "binaries");

/** The host refused this machine's address; the engine itself is not at fault. */
export function isAddressBlocked(stderr) {
  return /not a bot|http error 429|too many requests/i.test(stderr);
}

/**
 * The main source may only be skipped when it blocks the machine. At least one
 * fallback must always resolve, so a broken engine can never pass.
 */
export function evaluate(main, fallbacks) {
  if (!main.ok && !main.blocked) return "Ana kaynak çözümlenemedi.";
  if (!fallbacks.some((result) => result.ok)) return "Yedek kaynakların hiçbiri çözümlenemedi.";
  return null;
}

function resolveMedia(url) {
  const result = spawnSync(
    join(binaries, "yt-dlp.exe"),
    [
      "--ignore-config", "--no-warnings", "--skip-download", "--dump-single-json",
      "--js-runtimes", `deno:${join(binaries, "deno.exe")}`,
      "--", url,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 120_000 },
  );
  const stderr = `${result.stderr ?? ""}${result.error ? ` ${result.error.message}` : ""}`.trim();
  let formats = 0;
  if (result.status === 0) {
    try {
      formats = JSON.parse(result.stdout).formats?.length ?? 0;
    } catch {
      formats = 0;
    }
  }
  const ok = formats > 0;
  const blocked = !ok && isAddressBlocked(stderr);
  const host = new URL(url).hostname;
  if (ok) console.log(`${host}: ${formats} biçim bulundu.`);
  else if (blocked) console.log(`::warning::${host} bu makineyi engelledi; kaynak atlandı.`);
  else console.log(`${host}: başarısız. ${stderr.slice(0, 500) || "Biçim bulunamadı."}`);
  return { ok, blocked };
}

if (process.argv[1] && resolve(process.argv[1]) === script) {
  const failure = evaluate(resolveMedia(testMediaUrl), fallbackMediaUrls.map(resolveMedia));
  if (failure) {
    console.error(`::error::${failure}`);
    process.exit(1);
  }
  console.log("Motor duman testi geçti.");
}
