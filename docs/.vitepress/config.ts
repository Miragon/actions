import { miragonDocs } from "./miragon/config"

export default miragonDocs({
  repo: "Miragon/actions",
  title: "Miragon Actions",
  description: "GitHub Actions by Miragon, one folder per action and one version for all.",
  footerMessage: "Released under the MIT License.",
  githubStars: false,
  nav: [
    { text: "pin-npm-dependencies", link: "/pin-npm-dependencies/getting-started", activeMatch: "^/pin-npm-dependencies/" },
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
  },
})
