import { miragonDocs } from "./miragon/config"

export default miragonDocs({
  repo: "Miragon/actions",
  title: "Miragon Actions",
  description: "GitHub Actions by Miragon, one folder per action and one version for all.",
  footerMessage: "Released under the MIT License.",
  githubStars: false,
  nav: [
    { text: "pin-npm-dependencies", link: "/pin-npm-dependencies/getting-started", activeMatch: "^/pin-npm-dependencies/" },
    { text: "validate-claude-code-plugins", link: "/validate-claude-code-plugins/getting-started", activeMatch: "^/validate-claude-code-plugins/" },
    { text: "validate-agent-skills", link: "/validate-agent-skills/getting-started", activeMatch: "^/validate-agent-skills/" },
    { text: "validate-agent-instructions", link: "/validate-agent-instructions/getting-started", activeMatch: "^/validate-agent-instructions/" },
  ],
  sidebar: {
    "/pin-npm-dependencies/": [
      {
        text: "Start",
        items: [
          { text: "Why pin dependencies", link: "/pin-npm-dependencies/why-pin" },
          { text: "Getting started", link: "/pin-npm-dependencies/getting-started" },
          { text: "Guarantees and limits", link: "/pin-npm-dependencies/guarantees" },
        ],
      },
      {
        text: "Guides",
        items: [
          { text: "Fix findings", link: "/pin-npm-dependencies/fixing" },
          { text: "Monorepos", link: "/pin-npm-dependencies/monorepos" },
          { text: "Roll out", link: "/pin-npm-dependencies/rollout" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "Inputs and output", link: "/pin-npm-dependencies/reference/inputs" },
          { text: "Rules", link: "/pin-npm-dependencies/reference/rules" },
        ],
      },
    ],
    "/validate-claude-code-plugins/": [
      { text: "Start", items: [{ text: "Getting started", link: "/validate-claude-code-plugins/getting-started" }] },
    ],
    "/validate-agent-skills/": [
      { text: "Start", items: [{ text: "Getting started", link: "/validate-agent-skills/getting-started" }] },
    ],
    "/validate-agent-instructions/": [
      { text: "Start", items: [{ text: "Getting started", link: "/validate-agent-instructions/getting-started" }] },
    ],
  },
})
