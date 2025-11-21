import {
  Constr,
  Data,
  toHex,
  fromText,
  fromHex,
} from "https://unpkg.com/lucid-cardano@0.10.11/web/mod.js";
import { lucid, validatorAddress, validator, mintValidator } from "./common.js";

import {
  WIMSASSET_ID,
  LPASSET_ID,
  WIMSTOKENName,
  LPTOKENName,
  POLICY_ID,
  mintingPolicy,
} from "./mint/mintTokens.js";

async function getPoolState() {
  const utxos = await lucid.utxosAt(validatorAddress);
  console.log("UTxOs at script:", utxos);

  let adaReserve = 0n;
  let wimsReserve = 0n;

  for (const utxo of utxos) {
    adaReserve += utxo.assets.lovelace ?? 0n;
    wimsReserve += utxo.assets[WIMSASSET_ID] ?? 0n;
  }

  console.log("ADA reserve:", adaReserve);
  console.log("WIMS reserve:", wimsReserve);
  return { adaReserve, wimsReserve };
}

async function getMintingPolicyAndPkh(userAddress) {
  const { paymentCredential } = lucid.utils.getAddressDetails(userAddress);
  // const mintingPolicy = lucid.utils.nativeScriptFromJson({
  //   type: "sig",
  //   keyHash: paymentCredential.hash,
  // });

  const mintingPolicy = mintValidator; // PlutusV2 script
  const policyId = lucid.utils.mintingPolicyToId(mintValidator);

  // const policyId = lucid.utils.mintingPolicyToId(mintingPolicy);
  return { policyId, paymentCredential, mintingPolicy };
}

export async function addLiquidity(
  amountA,
  amountB,
  assetAPolicyId,
  assetBPolycyid,
  userAddress,
) {
  let { adaReserve, wimsReserve } = await getPoolState();
  const { policyId, paymentCredential, mintingPolicy } =
    await getMintingPolicyAndPkh(userAddress);
  // Paramètres du pool et de l’ajout
  //LPTokens minted must be save on=ff-chain
  // For the first time it is 0
  let lpTokensNumber = 25n;
  const lpToMint =
    wimsReserve === 0n
      ? adaReserve + amountA
      : (lpTokensNumber * amountA) / adaReserve;
  console.log("tokens to mint (lptokens is ", lpToMint);

  console.log("user pubkeyhash ", paymentCredential.hash);
  // Build transaction
  const redeemer = new Constr(0, [
    amountA,
    amountB,
    adaReserve,
    wimsReserve,
    lpTokensNumber,
    paymentCredential.hash,
    policyId,
    fromText(LPTOKENName),
  ]);

  const mintRedeemer = new Constr(0, [lpToMint]);

  const scriptUtxos = await lucid.utxosAt(validatorAddress);
  // Filtrer les UTxOs du wallet
  const userUtxos = await lucid.wallet.getUtxos();
  //const userUtxos = await lucid.utxosAt(walletAddress);

  console.log("Filtered user UTxOs:", userUtxos);
  console.log("scriptUtxos ", scriptUtxos);

  const tx = await lucid
    .newTx()
    .collectFrom([scriptUtxos[scriptUtxos.length - 1]], Data.to(redeemer)) // <-- redeemer ici
    .collectFrom(userUtxos, Data.void())
    .payToContract(
      validatorAddress,
      { inline: Data.to(1n) },
      {
        lovelace: amountA + adaReserve,
        [WIMSASSET_ID]: amountB + wimsReserve,
      },
    )

    .mintAssets(
      { [policyId + fromText(LPTOKENName)]: lpToMint },
      Data.to(mintRedeemer),
    )
    .attachMintingPolicy(mintingPolicy)
    .attachSpendingValidator(validator)
    // .payToAddress(userAddress, {
    //   [LPASSET_ID]: lpToMint,
    // })
    .addSignerKey(paymentCredential.hash)

    .complete();
  try {
    const signedTx = await tx.sign().complete();
    const txHash = await signedTx.submit();
    console.log("Tx hash addLiquidity:", txHash);
  } catch (err) {
    console.log(err);
  }
}
