import { lucid, connectWallet } from "../common.js";
import { fromText } from "https://unpkg.com/lucid-cardano@0.10.11/web/mod.js"; // ✅ Remplace stringToHex()
const walletAddress = await connectWallet();
// "addr_test1qzwcluxt4hlk8zpm8zfy8s5ltspd58eearserzhqwpsdnjgmz974wxd6jzjehrme3fk2c2y0la0w7ejh54af8xz5z2dq2p3cxk";
console.log("mint address is ", walletAddress);
const { paymentCredential } = lucid.utils.getAddressDetails(walletAddress);

export const mintingPolicy = lucid.utils.nativeScriptFromJson({
  type: "sig",
  keyHash: paymentCredential.hash,
});

const policyId = lucid.utils.mintingPolicyToId(mintingPolicy);

const tokenA = { assetName: "WIMSTOKEN", amount: 10_000_000n };
const tokenB = { assetName: "LPTOKEN", amount: 10_000_000n };

console.log("Policy ID:", policyId);

// 🪙 Conversion du nom de token en hex avec fromText()
const assetA = policyId + fromText(tokenA.assetName);
const assetB = policyId + fromText(tokenB.assetName);

// --- Création du minting policy ---
async function mint() {
  const tx = await lucid
    .newTx()
    .mintAssets(
      {
        [assetA]: tokenA.amount,
        [assetB]: tokenB.amount,
      },
      undefined,
    )
    .attachMintingPolicy(mintingPolicy)
    .payToAddress(walletAddress, {
      lovelace: 2_000_000n,
      [assetA]: tokenA.amount,
      [assetB]: tokenB.amount,
    })
    .complete();

  const signedTx = await tx.sign().complete();
  const txHash = await signedTx.submit();

  console.log("✅ Tokens minted!");
  console.log("Tx hash:", txHash);
  console.log("Policy ID:", policyId);
  console.log("Assets:", {
    WIMSTOKEN: assetA,
    LPTOKEN: assetB,
  });
}
// const addLiquidityBtn = document.getElementById("addLiqBtn");

// addLiquidityBtn.addEventListener("click", async () => {
//   const address = await connectWallet();
//   console.log(address);
//   await mint();
//   // addLiquidity(amountA, amountB, "", "", address);
// });

export const POLICY_ID =
  "5b8b3dc9b01fa3572c17d06bae693f7ca101933e646f6aa77a69fc24";
export const WIMSTOKENName = "WIMSTOKEN";
export const LPTOKENName = "LPTOKEN";
export const WIMSASSET_ID = assetA;
export const LPASSET_ID = assetB;
// Policy ID: ea055095c321927041cc6baa0076efeef9f3b60a21b1998b9da79c67
// ✅ Tokens minted!
// Tx hash: 778c0ac50f8d71174c573e5adfb4fecdb9c74e93212e1bb5b6c05db52637531a
// Policy ID: ea055095c321927041cc6baa0076efeef9f3b60a21b1998b9da79c67
// Assets: {
//   WIMSTOKEN: 'ea055095c321927041cc6baa0076efeef9f3b60a21b1998b9da79c6757494d53544f4b454e',
//   LPTOKEN: 'ea055095c321927041cc6baa0076efeef9f3b60a21b1998b9da79c674c50544f4b454e'
// }
