import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // React 18 needs the HTML presence form of inert on the hidden face.
    {
      name: "reactbits-react18-inert",
      enforce: "pre",
      transform(code, id) {
        if (!/reactbits\/(FlipCard|FuseButton)\.jsx$/.test(id)) return;
        return code.replace(
          /inert=\{([^}]+)\}/g,
          "inert={$1 ? '' : undefined}",
        );
      },
    },
    react(),
  ],
});
