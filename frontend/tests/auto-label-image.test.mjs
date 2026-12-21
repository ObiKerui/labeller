import assert from "node:assert/strict";
import { createServer as createHttpServer } from "node:http";
import path from "node:path";
import { after, before, test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createServer as createViteServer } from "vite";

let server;
let vite;
let getDatasetImageBlob;
let detectorApi;
let AutoLabelControl;
let EditorStoreProvider;
let requests;
let imageStatus = 200;
let detectorStatus = 200;

const image = {
  id: 1,
  file_name: "ships_panned_01.png",
  width: 10,
  height: 20,
};

before(async () => {
  server = createHttpServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    requests.push({
      method: req.method,
      url: req.url,
      contentType: req.headers["content-type"],
      body: Buffer.concat(chunks),
    });

    if (req.method === "GET") {
      res.writeHead(imageStatus, { "content-type": "image/png" });
      res.end("image bytes");
    } else {
      res.writeHead(detectorStatus, { "content-type": "application/json" });
      res.end(JSON.stringify({ detections: [] }));
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}`;
  vite = await createViteServer({
    configFile: false,
    envFile: false,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
    resolve: { alias: { "@": path.resolve("src") } },
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(url),
      "import.meta.env.VITE_API_DETECTOR_URL": JSON.stringify(url),
    },
  });
  ({ getDatasetImageBlob } = await vite.ssrLoadModule(
    "/src/entities/datasets/api.ts",
  ));
  ({ api: detectorApi } = await vite.ssrLoadModule(
    "/src/entities/detectors/api.ts",
  ));
  ({ AutoLabelControl } = await vite.ssrLoadModule(
    "/src/features/autoLabeller/components/AutoLabelControl.tsx",
  ));
  ({ EditorStoreProvider } = await vite.ssrLoadModule(
    "/src/features/bboxEditor/hooks/useEditorStore.ts",
  ));
});

after(async () => {
  await vite?.close();
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

test("downloads the full image and sends its bytes to the detector", async () => {
  requests = [];
  const originalFetch = globalThis.fetch;
  let fetchOptions;
  globalThis.fetch = (url, options) => {
    fetchOptions = options;
    return originalFetch(url, options);
  };
  try {
    const imageBlob = await getDatasetImageBlob(image);
    const result = await detectorApi.detectObjects({
      image: imageBlob,
      labels: ["ship"],
      threshold: 0.3,
    });
    assert.deepEqual(result, { detections: [] });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(fetchOptions.credentials, "same-origin");
  assert.equal(requests[0].url, "/images/ships_panned_01.png?size=full");
  assert.equal(requests[1].url, "/detect");
  const form = await new Response(requests[1].body, {
    headers: { "content-type": requests[1].contentType },
  }).formData();
  assert.equal(await form.get("image").text(), "image bytes");
  assert.equal(form.get("image").type, "image/png");
  assert.deepEqual(form.getAll("labels"), ["ship"]);
  assert.equal(form.get("threshold"), "0.3");
});

test("rejects unsuccessful image downloads", async () => {
  requests = [];
  imageStatus = 404;
  try {
    await assert.rejects(getDatasetImageBlob(image), /HTTP 404/);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, "GET");
  } finally {
    imageStatus = 200;
  }
});

test("propagates detector failures after an image download", async () => {
  requests = [];
  detectorStatus = 422;
  try {
    const imageBlob = await getDatasetImageBlob(image);
    await assert.rejects(
      detectorApi.detectObjects({ image: imageBlob, labels: ["ship"] }),
      (error) => error.response?.status === 422,
    );
    assert.deepEqual(
      requests.map(({ method }) => method),
      ["GET", "POST"],
    );
  } finally {
    detectorStatus = 200;
  }
});

function renderControl(images) {
  return renderToStaticMarkup(
    React.createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      React.createElement(
        EditorStoreProvider,
        null,
        React.createElement(AutoLabelControl, { dataset: { images } }),
      ),
    ),
  );
}

test("disables auto label when the dataset has no images", () => {
  const html = renderControl([]);
  assert.match(html, /<button[^>]*disabled=""[^>]*>.*Auto Label/);
});

test("enables auto label when an image is available", () => {
  const html = renderControl([image]);
  const button = html.match(/<button[^>]*>/)?.[0];
  assert.ok(button);
  assert.doesNotMatch(button, /\sdisabled(?:=|\s|>)/);
});
