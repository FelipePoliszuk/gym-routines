// A shared routine travels whole inside the link, after the "#". Browsers do
// not send that part to the server, so nothing is stored anywhere.
import { isLanguage, type Language } from "./messages";
import { isRecord, isRoutine, type Routine } from "./routine";

export interface SharedRoutine {
  language: Language;
  routine: Routine;
}

const HASH_PREFIX = "#r=";
// Real links are around 1,500 characters. This stops oversized ones early.
const MAX_HASH_LENGTH = 20_000;

async function transform(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream
): Promise<Uint8Array<ArrayBuffer>> {
  const output = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

/** Base64 with characters that are safe in a link. */
const toBase64Url = (bytes: Uint8Array): string =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

const fromBase64Url = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (char) =>
    char.charCodeAt(0)
  );

export const isShareHash = (hash: string): boolean => hash.startsWith(HASH_PREFIX);

/** Packs a routine into the part of a link that goes from the "#" on. */
export async function encodeShareHash({ language, routine }: SharedRoutine): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify({ language, routine }));
  return HASH_PREFIX + toBase64Url(await transform(json, new CompressionStream("deflate-raw")));
}

/** Reads the routine back. Null when the link is cut or was changed. */
export async function decodeShareHash(hash: string): Promise<SharedRoutine | null> {
  if (!isShareHash(hash) || hash.length > MAX_HASH_LENGTH) return null;
  try {
    const bytes = fromBase64Url(hash.slice(HASH_PREFIX.length));
    const json = await transform(bytes, new DecompressionStream("deflate-raw"));
    const data: unknown = JSON.parse(new TextDecoder().decode(json));
    if (!isRecord(data) || !isLanguage(data.language) || !isRoutine(data.routine)) return null;
    return { language: data.language, routine: data.routine };
  } catch {
    return null;
  }
}
