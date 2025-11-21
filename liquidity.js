//import { Lucid } from "https://unpkg.com/lucid-cardano@0.10.11/web/mod.js";
import { addLiquidity } from "./functions/addLiquidity.js";
import { connectWallet } from "./functions/common.js";
console.log("selectionné");

const addLiquidityBtn = document.getElementById("addLiqBtn");

addLiquidityBtn.addEventListener("click", async () => {
  const address = await connectWallet();
  console.log(address);
  let amountA = document.getElementById("liqAamount").value;
  let amountB = document.getElementById("liqBamount").value;
  amountA = BigInt(amountA) * 1_000_000n; //AMount A in Ada
  amountB = BigInt(amountB);
  console.log("Value", amountA, amountB);
  addLiquidity(amountA, amountB, "", "", address);
});
