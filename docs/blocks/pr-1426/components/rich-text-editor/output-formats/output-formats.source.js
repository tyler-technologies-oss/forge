import "@tylertech/forge-rich-text-editor";
import "@tylertech/forge-rich-text-editor/features";
const editor = document.getElementById("output-formats-editor");
const jsonOutput = document.getElementById("output-formats-json");
const htmlOutput = document.getElementById("output-formats-html");
const markdownOutput = document.getElementById("output-formats-markdown");
const showOutputs = () => {
  jsonOutput.textContent = JSON.stringify(editor.toJSON(), null, 2);
  htmlOutput.textContent = editor.toHTML();
  markdownOutput.textContent = editor.toMarkdown();
};
editor.addEventListener("initialized", showOutputs);
editor.addEventListener("change", showOutputs);
