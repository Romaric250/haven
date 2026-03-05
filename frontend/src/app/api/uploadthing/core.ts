import { createUploadthing, type FileRouter } from 'uploadthing/next';

const f = createUploadthing();

export const ourFileRouter = {
  postMedia: f({
    image: { maxFileSize: '4MB', maxFileCount: 4 },
    video: { maxFileSize: '32MB', maxFileCount: 1 },
  })
    .middleware(async () => {
      return { userId: 'user' };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.url };
    }),
  havenImage: f({
    image: { maxFileSize: '4MB', maxFileCount: 4 },
  })
    .middleware(async () => {
      return { userId: 'user' };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
