import { IconRegistry } from "@tylertech/forge/icon";
import { tylIconEmail } from "@tylertech/tyler-icons";
IconRegistry.define([tylIconEmail]);
const form = document.getElementById("contact-details-form");
form?.addEventListener("submit", (evt) => {
  evt.preventDefault();
});
