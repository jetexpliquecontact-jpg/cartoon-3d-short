/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");

// scripts/short.py asks for a key frame at the start of each shot, so that one shot can be replaced later without re-encoding the rest
Config.overrideFfmpegCommand(({ args }) => {
  const k = process.env.SHORT_KEYS, i = args.indexOf("libx264");
  return k && i > 0 ? [...args.slice(0, i + 1), "-force_key_frames", k, ...args.slice(i + 1)] : args;
});
