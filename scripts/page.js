async function waitForEditor(timeout = 10000) {
  const start = Date.now();

  while (Date.now() - start < timeout) {
    // Monaco
    if (
      typeof monaco !== "undefined" &&
      monaco.editor &&
      monaco.editor.getModels().length > 0
    ) {
      return "monaco";
    }

    // CodeMirror
    const cm = document.querySelector(".cm-content");
    if (cm?.cmView?.view?.state?.doc) {
      return "codemirror";
    }

    await new Promise((r) => setTimeout(r, 100));
  }

  throw new Error("Timed out waiting for editor");
}

(async () => {
  const editorType = await waitForEditor();
  console.log(editorType)

  let code;

  if (editorType === "monaco") {
    code = monaco.editor.getModels()[0].getValue();
  } else {
    code = document.querySelector(".cm-content").cmView.view.state.doc.toString();
  }

  const parameterCount = code.match(/(?<=\().*(?=\))/)[0].split(',').length - 1;
  const functionName = code.match(/def.*(?=\()/)[0].replace("def ", "")

  const name = document.querySelector(".text-title-large")?.textContent?.trim();
  let testcases = "";
  
  if (editorType === "monaco") {
    testcases = [...document.querySelectorAll('div[role="textbox"].cm-content .cm-line')].map(line => line.textContent).join("\n");
  } else {
    testcases = [...document.querySelectorAll('div[role="textbox"].cm-content')[1].querySelectorAll('.cm-line')].map(line => line.textContent).join("\n");
  }

  window.postMessage({
    source: "leetcode-extension",
    code,
    name,
    functionName,
    testcases,
    parameterCount
  });
})();
