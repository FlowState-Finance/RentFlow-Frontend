import {
  getPublicKey,
  isConnected,
  signTransaction,
  getNetwork,
  requestAccess,
} from "@stellar/freighter-api";

export async function checkFreighterInstalled(): Promise<boolean> {
  try {
    return await isConnected();
  } catch {
    return false;
  }
}

export async function connectFreighter(): Promise<{ address: string; network: string }> {
  const installed = await checkFreighterInstalled();
  if (!installed) {
    throw new Error(
      "Freighter wallet is not installed. Please install it from freighter.app"
    );
  }

  // requestAccess prompts the user to approve the connection
  await requestAccess();

  const address = await getPublicKey();
  if (!address) throw new Error("Could not retrieve wallet address");

  const network = await getNetwork();

  return { address, network };
}

export async function signTx(xdr: string, network: string): Promise<string> {
  const signedXdr = await signTransaction(xdr, { network });
  if (!signedXdr) throw new Error("Transaction signing failed or was rejected");
  return signedXdr;
}
