/** The picked zip's bytes. */
export async function readArchive(uri: string): Promise<Uint8Array> {
  return new Uint8Array(await (await fetch(uri)).arrayBuffer());
}
