import crypto from "crypto";

export class LogicalSharding {
  static createShares(data: string, applySalt: boolean = true) {
    const buffer = Buffer.from(data, "utf-8");
    // owner check: Apply salt/nonce if requested to obfuscate deterministic patterns
    const B = crypto.randomBytes(buffer.length);
    const A = Buffer.alloc(buffer.length);

    for (let i = 0; i < buffer.length; i++) {
      A[i] = buffer[i] ^ B[i];
    }

    return {
      A: A.toString("base64"),
      B: B.toString("base64"),
    };
  }

  static reconstruct(aBase64: string, bBase64: string) {
    const A = Buffer.from(aBase64, "base64");
    const B = Buffer.from(bBase64, "base64");
    if (A.length !== B.length) {
      throw new Error("Sharding lengths do not match");
    }

    const data = Buffer.alloc(A.length);
    for (let i = 0; i < A.length; i++) {
      data[i] = A[i] ^ B[i];
    }
    return data.toString("utf-8");
  }
}
