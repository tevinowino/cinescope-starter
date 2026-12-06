// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InstallButton, InstallPopup, InstallProvider } from "./InstallApp";

function stubDisplayMode({ standalone }) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: standalone, addEventListener() {}, removeEventListener() {} });
}

function fireInstallPrompt({ outcome = "accepted" } = {}) {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  event.prompt = vi.fn();
  event.userChoice = Promise.resolve({ outcome });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

beforeEach(() => {
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("InstallButton", () => {
  it("shows the browser's install dialog when the browser offered one", async () => {
    stubDisplayMode({ standalone: false });
    render(
      <InstallProvider>
        <InstallButton />
      </InstallProvider>
    );
    const promptEvent = fireInstallPrompt();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Install App" }));
    });

    expect(promptEvent.prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Install App" })).toBeNull();
  });

  it("explains how to install when the browser cannot prompt", () => {
    stubDisplayMode({ standalone: false });
    render(
      <InstallProvider>
        <InstallButton />
      </InstallProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Install App" }));

    expect(screen.getByRole("heading", { name: "Install synox" })).toBeTruthy();
  });

  it("is hidden when the app is already running installed", () => {
    stubDisplayMode({ standalone: true });
    render(
      <InstallProvider>
        <InstallButton />
      </InstallProvider>
    );

    expect(screen.queryByRole("button", { name: "Install App" })).toBeNull();
  });
});

describe("InstallPopup", () => {
  it("appears after a delay when installing is possible and stays away once dismissed", () => {
    vi.useFakeTimers();
    stubDisplayMode({ standalone: false });
    const { unmount } = render(
      <InstallProvider>
        <InstallPopup />
      </InstallProvider>
    );
    fireInstallPrompt();
    expect(screen.queryByRole("dialog", { name: "Install synox" })).toBeNull();

    act(() => {
      vi.advanceTimersByTime(12_500);
    });
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(screen.queryByRole("dialog", { name: "Install synox" })).toBeNull();
    unmount();

    render(
      <InstallProvider>
        <InstallPopup />
      </InstallProvider>
    );
    fireInstallPrompt();
    act(() => {
      vi.advanceTimersByTime(20_000);
    });

    expect(screen.queryByRole("dialog", { name: "Install synox" })).toBeNull();
  });
});
