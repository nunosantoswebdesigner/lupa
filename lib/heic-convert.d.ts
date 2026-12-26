declare module "heic-convert" {
  export default function convert(opcoes: { buffer: ArrayBufferLike; format: "JPEG" | "PNG"; quality?: number }): Promise<ArrayBuffer>;
}
