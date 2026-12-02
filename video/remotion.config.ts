import { Config } from "@remotion/cli/config";

// H.264 MP4, yuv420p (lecture universelle), qualité élevée.
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setCrf(16);
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
