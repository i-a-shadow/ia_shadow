# code-graph-neo path code viewer

Small static page that searches file paths in `misssglory/code-graph-neo` and renders matching files as code blocks.

## Features

- Path substring search over the repo tree via GitHub API.
- For each match, renders code with a filename comment header:
  - `/* filename: <path> */`
- Copy button to copy each full code block.

## Run

Open `index.html` in a browser.
