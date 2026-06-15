import fs from "node:fs/promises";
import type { PluginDefinition } from "@yaakapp/api";

export const plugin: PluginDefinition = {
  templateFunctions: [
    {
      name: "json.readFile",
      description: "Read a UTF-8 file and escape its contents for use inside a JSON string",
      previewType: "none",
      previewArgs: ["path"],
      args: [
        {
          type: "file",
          name: "path",
          label: "File",
          title: "Select File",
        },
        {
          type: "accordion",
          label: "File Preview",
          inputs: [],
          async dynamic(_ctx, args) {
            const path = args.values.path;
            if (!path) {
              return {
                inputs: [{ type: "markdown", content: "_Select a file to preview it._" }],
              };
            }

            try {
              const contents = await fs.readFile(String(path), "utf8");
              return { inputs: [{ type: "markdown", content: contents }] };
            } catch (error) {
              return {
                inputs: [
                  {
                    type: "markdown",
                    content: `**Unable to preview file:** ${String(error)}`,
                  },
                ],
              };
            }
          },
        },
      ],
      async onRender(_ctx, args) {
        const path = args.values.path;
        if (!path) return null;

        const contents = await fs.readFile(String(path), "utf8");
        return JSON.stringify(contents).slice(1, -1);
      },
    },
  ],
};
