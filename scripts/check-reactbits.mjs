import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
const revision = "6d8aba2fb120c47160fa415418daff032386372a";
const cdn =
  "https://cdn.jsdelivr.net/gh/DavidHDev/react-bits@" +
  revision +
  "/src/content/";
const groups = {
  Micro: [
    "FlipCard",
    "GlideSelect",
    "FuseButton",
    "RubberSegment",
    "SlingButton",
  ],
  Components: ["SpecularButton", "SpotlightCard"],
  Animations: ["LogoLoop", "StarBorder", "AnimatedContent"],
  TextAnimations: ["BlurText", "ShinyText"],
};
const normalize = (text) => text.replaceAll("\r\n", "\n");
for (const [group, names] of Object.entries(groups)) {
  await Promise.all(
    names.map(async (name) => {
      const folder = name === "SpotlightCard" ? "Components" : "reactbits";
      const files = ["jsx"];
      for (const ext of files) {
        const filename = name + "." + ext;
        const url = cdn + group + "/" + name + "/" + filename;
        const { stdout } = await run("curl", ["-fsSL", "--retry", "2", url]);
        const local = await readFile(
          new URL("../src/" + folder + "/" + filename, import.meta.url),
          "utf8",
        );
        if (normalize(stdout) !== normalize(local))
          throw new Error(filename + " difiere de " + url);
        if (ext === "jsx" && stdout.includes("./" + name + ".css"))
          files.push("css");
      }
      console.log(name + " OK (" + files.join(", ") + ")");
    }),
  );
}
