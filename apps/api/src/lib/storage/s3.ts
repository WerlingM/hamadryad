/**
 * @file Keeps photos in an S3 bucket. Credentials come from the AWS SDK's default chain: the
 * task's role on AWS, or a single sign-on profile (AWS_PROFILE) on a laptop.
 */

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from "@aws-sdk/client-s3";
import type { Readable } from "node:stream";
import type { PhotoStore } from "./types";

export interface S3StoreOptions {
  bucket: string;
  /** Address of an S3-compatible server to use instead of AWS. */
  endpoint?: string;
}

/**
 * S3 answers 404 for a missing photo only if the caller may list the bucket; otherwise it
 * answers 403, which is treated as an error.
 */
const isMissing = (err: unknown) => err instanceof S3ServiceException && err.$metadata.httpStatusCode === 404;

/**
 * Creates a store backed by an S3 bucket. The region comes from AWS_REGION.
 *
 * @param options - The bucket, and an address if it isn't on AWS.
 * @returns The store.
 */
export function createS3Store({ bucket, endpoint }: S3StoreOptions): PhotoStore {
  const client = new S3Client(
    // S3-compatible servers often lack bucket subdomains and the newer default checksums.
    endpoint
      ? { endpoint, forcePathStyle: true, requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED" }
      : {}
  );
  const target = (name: string) => ({ Bucket: bucket, Key: name });
  return {
    async save(name, data, contentType) {
      await client.send(new PutObjectCommand({ ...target(name), Body: data, ContentType: contentType }));
    },
    async open(name) {
      try {
        const object = await client.send(new GetObjectCommand(target(name)));
        return { body: object.Body as Readable, size: object.ContentLength ?? 0 };
      } catch (err) {
        if (isMissing(err)) return null;
        throw err;
      }
    },
    async exists(name) {
      try {
        await client.send(new HeadObjectCommand(target(name)));
        return true;
      } catch (err) {
        if (isMissing(err)) return false;
        throw err;
      }
    },
    async remove(name) {
      await client.send(new DeleteObjectCommand(target(name)));
    },
  };
}
