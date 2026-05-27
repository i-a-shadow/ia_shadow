const OWNER = "misssglory";
const REPO = "code-graph-neo";
const BRANCH = "main";
const MAX_RESULTS = 20;

const searchForm = document.getElementById("searchForm");
const pathQueryInput = document.getElementById("pathQuery");
const statusNode = document.getElementById("status");
const resultsNode = document.getElementById("results");
const template = document.getElementById("resultTemplate");

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultsNode.innerHTML = "";

  const query = pathQueryInput.value.trim().toLowerCase();
  if (!query) {
    setStatus("Enter a path fragment.");
    return;
  }

  setStatus("Loading repository tree...");

  try {
    const treeItems = await fetchTree();
    const matchedFiles = treeItems
      .filter((item) => item.type === "blob" && item.path.toLowerCase().includes(query))
      .slice(0, MAX_RESULTS);

    if (matchedFiles.length === 0) {
      setStatus(`No files found containing \"${query}\".`);
      return;
    }

    setStatus(`Found ${matchedFiles.length} files. Fetching file contents...`);

    for (const file of matchedFiles) {
      await renderFileResult(file.path);
    }

    setStatus(`Rendered ${matchedFiles.length} files.`);
  } catch (error) {
    console.error(error);
    setStatus(`Failed: ${error.message}`);
  }
});

function setStatus(message) {
  statusNode.textContent = message;
}

async function fetchTree() {
  const url = `https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load tree (${response.status}).`);
  }

  const data = await response.json();
  return data.tree || [];
}

async function renderFileResult(path) {
  const rawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`;
  const response = await fetch(rawUrl);
  if (!response.ok) {
    throw new Error(`Could not fetch ${path} (${response.status}).`);
  }

  const source = await response.text();
  const fileUrl = `https://github.com/${OWNER}/${REPO}/blob/${BRANCH}/${path}`;

  const fragment = template.content.cloneNode(true);
  const fileLink = fragment.querySelector(".file-link");
  const codeNode = fragment.querySelector("code");
  const copyBtn = fragment.querySelector(".copy-btn");

  fileLink.href = fileUrl;
  fileLink.textContent = path;

  // Include a filename comment at the top of each code block.
  const withFilenameHeader = `/* filename: ${path} */\n${source}`;
  codeNode.textContent = withFilenameHeader;

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(withFilenameHeader);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    } catch {
      copyBtn.textContent = "Copy failed";
    }
  });

  resultsNode.appendChild(fragment);
}
