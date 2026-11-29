// The Real-or-mock modal in the page: MOCK on a fresh session with the lab's line, closes and stays closed, Escape closes it, no simulation banner.
// This lab is mock only (the server refuses Real), so there is no REAL state.
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App, { MODE_LINES } from "./App.jsx";

const INFO = { name: "WIMSE Lab", demoId: "wimse-lab", source: "mock", realAvailable: false, realHint: "This lab is mock-only.", simulated: true };
const HEALTH = { status: "ok", catalogId: "C-test" };

beforeEach(() => {
  sessionStorage.clear();
  globalThis.fetch = vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (url === "/api/health" ? HEALTH : url === "/api/info" ? INFO : {}) }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); sessionStorage.clear(); });

describe("Real-or-mock modal", () => {
  it("opens on MOCK with the lab's line, and the old simulation banner is gone", async () => {
    render(<App />);
    const m = await screen.findByTestId("mode-modal");
    expect(m).toHaveAttribute("data-mode", "mock");
    expect(m).toHaveTextContent(/^MOCK/);
    expect(m).toHaveTextContent(MODE_LINES.mock);
    expect(m).toHaveTextContent(/in-process mocks/);
    expect(m).toHaveTextContent(/Nothing leaves this container/);
    expect(document.querySelector(".banner")).toBeNull();
    expect(document.body.textContent).not.toMatch(/Simulation: all tokens/);
    await waitFor(() => expect(screen.getByText(/health: ok/)).toBeInTheDocument());
  });

  it("closes on Got it and stays closed after a same-session reload", async () => {
    const first = render(<App />);
    fireEvent.click(await screen.findByTestId("mode-modal-ok"));
    expect(screen.queryByTestId("mode-modal")).toBeNull();
    first.unmount();
    render(<App />);
    await waitFor(() => expect(screen.getByText(/health: ok/)).toBeInTheDocument());
    expect(screen.queryByTestId("mode-modal")).toBeNull();
  });

  it("keeps the mock-only claim on the page after Got it (footer)", async () => {
    render(<App />);
    fireEvent.click(await screen.findByTestId("mode-modal-ok"));
    expect(await screen.findByText(/mock only: every token, issuer and trust domain is an in-process mock/)).toBeInTheDocument();
  });

  it("Escape closes it", async () => {
    render(<App />);
    await screen.findByTestId("mode-modal");
    fireEvent.keyDown(screen.getByTestId("mode-modal"), { key: "Escape" });
    expect(screen.queryByTestId("mode-modal")).toBeNull();
  });

  it("stays MOCK even when the server answers with a real-looking mode (the lab can never reach Real)", async () => {
    globalThis.fetch = vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (url === "/api/health" ? HEALTH : url === "/api/info" ? { ...INFO, source: "real" } : {}) }));
    render(<App />);
    expect(await screen.findByTestId("mode-modal")).toHaveAttribute("data-mode", "mock");
    await waitFor(() => expect(screen.getByText(/health: ok/)).toBeInTheDocument());
    expect(screen.getByTestId("mode-modal")).toHaveAttribute("data-mode", "mock");
  });
});
