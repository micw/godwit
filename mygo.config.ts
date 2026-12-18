// The app as `mygo build` packages it. The release workflow signs with the
// Developer ID it imports and notarizes (release.yml); elsewhere builds are
// signed ad hoc.
const env = process.env;
const provisioningProfile = env.MACOS_PROVISIONING_PROFILE;
const entitlements = env.MACOS_ENTITLEMENTS;
if (Boolean(provisioningProfile) !== Boolean(entitlements)) {
  throw new Error("Set both MACOS_PROVISIONING_PROFILE and MACOS_ENTITLEMENTS for communication notifications");
}

export default {
  name: "Godwit",
  identifier: "io.github.micw.godwit",
  version: "2026.12.1",
  copyright: "© 2026 The Godwit Authors",
  icon: "assets/icon.png",
  // Godwit as the mail app: macOS's Info.plist and Linux's desktop entry offer it
  // for mailto (the MSIX declares it in msix.yml); links reach OnOpenURL (cmd/godwit/gui.go).
  urlSchemes: ["mailto"],
  main: "./cmd/godwit",
  devUrl: "http://localhost:5173",
  devCommand: "cd web && bun run dev",
  buildCommand: "cd web && bun install --frozen-lockfile && bun run build",
  frontendDist: "web/dist",
  bindings: "web/src/mygo.ts",
  i18n: { dir: "internal/i18n", source: "en" },
  macos: {
    icon: "assets/AppIcon.icon", // compiled with actool, which needs Xcode 26+; without it the app keeps icon's .icns
    // Set both only for a signed build with an authorized profile (.github/actions/macos-sign/README.md).
    provisioningProfile,
    infoPlist: {
      NSUserActivityTypes: ["INSendMessageIntent"],
      NSSupportsAutomaticTermination: false,
    },
    signingIdentity: env.MACOS_SIGNING_IDENTITY || "-",
    // Native plugins are libraries other developers sign: the hardened runtime
    // loads them only with library validation off (docs/adr/0017-macos-library-validation.md).
    entitlements: entitlements || "assets/entitlements.plist",
    notarize: env.NOTARY_KEYCHAIN ? { keychainProfile: "notary", keychain: env.NOTARY_KEYCHAIN } : undefined,
  },
  // Keep the program name, but don't replace the upstream shortcuts or installation.
  windows: { installDirName: "Godwit-micw", displayName: "Godwit (micw)", signCommand: env.WINDOWS_SIGN_COMMAND },
  // The Arch package updates through pacman, not the Windows release feed.
  updates: env.MICW_ARCH_PACKAGE === "1" ? undefined : {
    publicKey: "O9tAPj4hb3H2hkNlQVbv9Um/eQsMAVdPQH2nG1mTVUo=",
    github: "micw/godwit",
    tagPrefix: "micw-v",
    deltas: 0,
  },
};
