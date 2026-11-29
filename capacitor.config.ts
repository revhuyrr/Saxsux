import type { CapacitorConfig } from "@capacitor/cli";

const remoteUrl = (process.env.CHUTXANI_WEB_URL || "").trim().replace(/\/+$/, "");
if (remoteUrl && !remoteUrl.startsWith("https://")) {
  throw new Error("CHUTXANI_WEB_URL must be an HTTPS URL pointing to the deployed Chutxani web app.");
}

const config: CapacitorConfig = {
  appId: "com.revhuyrr.chutxani",
  appName: "Chutxani",
  webDir: "android-fallback",
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
  ...(remoteUrl ? { server: { url: remoteUrl, cleartext: false } } : {}),
};

export default config;
