import { TestEnvironment } from "jest-environment-jsdom";

// jsdom не содержит fetch и связанных с ним классов. Берём их из Node.js, они нужны MSW.
const NODE_GLOBALS = {
  fetch,
  Request,
  Response,
  Headers,
  AbortController,
  AbortSignal,
  TextEncoder,
  TextDecoder,
  ReadableStream,
  WritableStream,
  TransformStream,
  BroadcastChannel,
  structuredClone,
  setImmediate,
  clearImmediate,
};

export default class JsdomWithFetch extends TestEnvironment {
  // Пакеты подключаются в варианте для Node.js, иначе msw/node недоступен.
  exportConditions() {
    return [""];
  }

  async setup() {
    await super.setup();
    Object.assign(this.global, NODE_GLOBALS);
  }
}
