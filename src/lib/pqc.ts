import kyber from "crystals-kyber";
import crypto from "crypto";

export class PQC {
  static generateKeyPair() {
    const [pk, sk] = kyber.KeyGen768();
    return {
      pk: Buffer.from(pk).toString("base64"),
      sk: Buffer.from(sk).toString("base64"),
    };
  }

  // Encapsulate symmetric key using Kyber public key
  static encapsulate(pkBase64: string) {
    const pk = new Uint8Array(Buffer.from(pkBase64, "base64"));
    const [c, ss] = kyber.Encrypt768(pk);
    return {
      ciphertext: Buffer.from(c).toString("base64"),
      sharedSecret: Buffer.from(ss), // The AES symmetric key
    };
  }

  // Decapsulate using Kyber private key to get symmetric key
  static decapsulate(ciphertextBase64: string, skBase64: string) {
    const c = new Uint8Array(Buffer.from(ciphertextBase64, "base64"));
    const sk = new Uint8Array(Buffer.from(skBase64, "base64"));
    const ss = kyber.Decrypt768(c, sk);
    return Buffer.from(ss);
  }

  // Symmetric Encryption for '조각 B'
  static encryptData(data: string | Buffer, key: Buffer) {
    const bufferData =
      typeof data === "string" ? Buffer.from(data, "utf-8") : data;
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([
      cipher.update(bufferData),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    return {
      encrypted: encrypted.toString("base64"),
      iv: iv.toString("base64"),
      authTag: authTag.toString("base64"),
    };
  }

  static decryptData(
    encryptedBase64: string,
    key: Buffer,
    ivBase64: string,
    authTagBase64: string,
  ) {
    const encrypted = Buffer.from(encryptedBase64, "base64");
    const iv = Buffer.from(ivBase64, "base64");
    const authTag = Buffer.from(authTagBase64, "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]);
  }
}
