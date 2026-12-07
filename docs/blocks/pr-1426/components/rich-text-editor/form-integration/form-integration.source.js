import "@tylertech/forge-rich-text-editor";
import "@tylertech/forge-rich-text-editor/features";
const form = document.getElementById("form-integration-form");
const editor = document.getElementById("form-integration-editor");
const output = document.getElementById("form-integration-output");
form.addEventListener("submit", (evt) => {
  evt.preventDefault();
  const title = new FormData(form).get("title");
  output.textContent = [`title:    ${title}`, `toHTML(): ${editor.toHTML()}`, `toJSON(): ${JSON.stringify(editor.toJSON())}`].join("\n\n");
});
form.addEventListener("reset", () => {
  editor.content = "";
  output.textContent = "Submit to see the extracted values.";
});
