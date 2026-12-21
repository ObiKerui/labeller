import assert from "node:assert/strict";
import { createServer as createHttpServer } from "node:http";
import path from "node:path";
import { after, before, test } from "node:test";
import { createServer as createViteServer } from "vite";

let server;
let vite;
let api;
let received;
let status = 200;

const detections = {
  detections: [{ label: "cat", score: 0.9, box: [1, 2, 3, 4] }],
};

before(async () => {
  server = createHttpServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    received = {
      method: req.method,
      url: req.url,
      contentType: req.headers["content-type"],
      body: Buffer.concat(chunks),
    };
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(status === 200 ? detections : { detail: "Invalid" }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  vite = await createViteServer({
    configFile: false,
    envFile: false,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
    resolve: { alias: { "@": path.resolve("src") } },
    define: {
      "import.meta.env.VITE_API_DETECTOR_URL": JSON.stringify(
        `http://127.0.0.1:${port}`,
      ),
    },
  });
  ({ api } = await vite.ssrLoadModule("/src/entities/detectors/api.ts"));
});

after(async () => {
  await vite?.close();
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

test("uploads the image, repeated labels and zero threshold", async () => {
  const image = new File(["image bytes"], "image.png", { type: "image/png" });
  const result = await api.detectObjects({
    image,
    labels: ["cat", "dog"],
    threshold: 0,
  });

  assert.deepEqual(result, detections);
  assert.equal(received.method, "POST");
  assert.equal(received.url, "/detect");
  assert.match(received.contentType, /^multipart\/form-data; boundary=/);
  const form = await new Response(received.body, {
    headers: { "content-type": received.contentType },
  }).formData();
  const uploaded = form.get("image");
  assert.equal(uploaded.name, "image.png");
  assert.equal(uploaded.type, "image/png");
  assert.equal(await uploaded.text(), "image bytes");
  assert.deepEqual(form.getAll("labels"), ["cat", "dog"]);
  assert.equal(form.get("threshold"), "0");
});

test("omits an unspecified threshold", async () => {
  await api.detectObjects({ image: new Blob(["image"]), labels: ["cat"] });
  const form = await new Response(received.body, {
    headers: { "content-type": received.contentType },
  }).formData();
  assert.equal(form.has("threshold"), false);
});

test("propagates detector errors", async () => {
  status = 422;
  try {
    await assert.rejects(
      api.detectObjects({ image: new Blob(["image"]), labels: [] }),
      (error) => error.response?.status === 422,
    );
  } finally {
    status = 200;
  }
});

test("preserves the existing detect endpoint", async () => {
  await api.detect("detector-id");
  assert.equal(received.url, "/detectors/detector-id/detect");
});
