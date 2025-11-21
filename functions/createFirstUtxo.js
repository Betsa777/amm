import { validatorAddress, lucid, connectWallet } from "./common.js";
import { Data } from "https://unpkg.com/lucid-cardano@0.10.11/web/mod.js";
console.log(validatorAddress);

async function createfirstUtxo() {
  let adaR = 2_000_000n; // en ADA
  let tokR = 0n;
  await connectWallet();

  // Construire la transaction
  const tx = await lucid
    .newTx()
    .payToContract(
      validatorAddress,
      { inline: Data.to(1n) },
      { lovelace: 2_000_000n },
    )
    .complete();

  const signedTx = await tx.sign().complete();
  const txHash = await signedTx.submit();
  console.log("Tx hash:", txHash);
}

createfirstUtxo();
//056fcb4380439bd45e930dbc4ab559f250c2ce92bd078fd9dc0673f728a4fdcc
