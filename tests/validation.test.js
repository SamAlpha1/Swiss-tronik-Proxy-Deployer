import test from "node:test";
import assert from "node:assert/strict";
import { validateRpcUrl } from "../scripts/validation.js";

test("accepts valid HTTP(S) RPC endpoints", () => {
  assert.equal(validateRpcUrl("https://json-rpc.testnet.swisstronik.com/"), "https://json-rpc.testnet.swisstronik.com/");
  assert.equal(validateRpcUrl("http://127.0.0.1:8545"), "http://127.0.0.1:8545");
});

test("rejects malformed or unsupported RPC endpoints", () => {
  for (const value of ["", " ", "not-a-url", "file:///tmp/rpc", "ftp://rpc.example", "https://[broken", "https://rpc.example:0", "https://rpc.example:65536"]) {
    assert.throws(() => validateRpcUrl(value), /SWTR_RPC_URL/);
  }
});

test("rejects credentials, fragments, and embedded whitespace", () => {
  for (const value of ["https://user:secret@rpc.example", "https://rpc.example/#fragment", "https://bad host/rpc", "https://rpc.example/path with space", "https://rpc.example/?token=bad value"]) {
    assert.throws(() => validateRpcUrl(value), /SWTR_RPC_URL/);
  }
});
