// Online runtime tests only use openly licensed media. The default source is
// the Blender Foundation's "Big Buck Bunny" short film (CC BY 3.0,
// https://peach.blender.org). Override with LIPIT_TEST_MEDIA_URL to test a
// video you own or are otherwise permitted to download.
export const testMediaUrl =
  process.env.LIPIT_TEST_MEDIA_URL || "https://www.youtube.com/watch?v=aqz-KE-bpKQ";

// The same film on hosts that also serve cloud build machines. YouTube often
// rejects those with a bot check, which says nothing about the engine itself.
export const fallbackMediaUrls = [
  "https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_4K.webm",
  "https://archive.org/details/BigBuckBunny_124",
];
