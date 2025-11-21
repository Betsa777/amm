//import { Lucid } from "https://unpkg.com/lucid-cardano@0.10.11/web/mod.js";
import { lucid, connectWallet } from "./functions/common.js";

console.log("selectionné");
document
  .getElementById("connectBtn")
  .addEventListener("click", async function () {
    await connectWallet();
  });
