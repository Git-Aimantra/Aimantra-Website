import { act, render, screen } from "@testing-library/react";
import NewYearCountdown from "./NewYearCountdown";

describe("NewYearCountdown", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  test("counts down to local midnight on 1 Jan 2027 and ticks every second", () => {
    jest.setSystemTime(new Date(2026, 11, 31, 20, 0, 0));
    const { container, unmount } = render(<NewYearCountdown />);
    expect(screen.getByText("Countdown to 2027")).toBeInTheDocument();
    const nums = () => [...container.querySelectorAll(".nyc__num")].map((n) => n.textContent);
    expect(nums()).toEqual(["00", "04", "00", "00"]);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(nums()).toEqual(["00", "03", "59", "59"]);
    expect(jest.getTimerCount()).toBe(1);
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });

  test("uses the admin label when one is set", () => {
    jest.setSystemTime(new Date(2026, 11, 31, 20, 0, 0));
    render(<NewYearCountdown label="New year in" />);
    expect(screen.getByText("New year in")).toBeInTheDocument();
  });

  test("shows Happy New Year 2027 just after midnight", () => {
    jest.setSystemTime(new Date(2027, 0, 1, 0, 0, 5));
    const { container } = render(<NewYearCountdown />);
    expect(screen.getAllByText("Happy New Year 2027").length).toBeGreaterThan(0);
    expect(container.querySelector(".nyc__tiles")).toBeNull();
    expect(container.querySelector(".nyc__sr[aria-live]")).toHaveAttribute("aria-live", "polite");
  });

  test("still shows on 7 Jan 2027 and hides from 8 Jan 2027", () => {
    jest.setSystemTime(new Date(2027, 0, 7, 23, 59, 0));
    const a = render(<NewYearCountdown />);
    expect(a.container.querySelector(".nyc")).not.toBeNull();
    a.unmount();
    jest.setSystemTime(new Date(2027, 0, 9, 12, 0, 0));
    const b = render(<NewYearCountdown />);
    expect(b.container.querySelector(".nyc")).toBeNull();
    expect(jest.getTimerCount()).toBe(0);
  });

  test("renders nothing when switched off", () => {
    jest.setSystemTime(new Date(2026, 11, 31, 20, 0, 0));
    const { container } = render(<NewYearCountdown enabled={false} />);
    expect(container.querySelector(".nyc")).toBeNull();
  });

  test("switches to the celebration when midnight passes while open", () => {
    jest.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    render(<NewYearCountdown />);
    expect(screen.getByText("Countdown to 2027")).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getAllByText("Happy New Year 2027").length).toBeGreaterThan(0);
  });
  test("renders staggered letters, the year, looping fireworks and 20 confetti pieces only for the celebration", () => {
    jest.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    const { container } = render(<NewYearCountdown />);
    expect(container.querySelector(".nyc__fx")).toBeNull();
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(container.querySelector(".nyc")).toHaveAttribute("data-phase", "celebrate");
    const letters = [...container.querySelectorAll(".nyc__ch")];
    expect(letters.map((l) => l.textContent).join("")).toBe("HappyNewYear");
    expect(letters.map((l) => l.style.getPropertyValue("--i"))).toEqual(letters.map((_, i) => String(i)));
    expect(container.querySelector(".nyc__word:nth-child(2)")).toHaveTextContent("New");
    expect(container.querySelector(".nyc__year")).toHaveTextContent("2027");
    expect(container.querySelector(".nyc__wish-visual")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll(".nyc__firework")).toHaveLength(3);
    expect(container.querySelectorAll(".nyc__firework-ring")).toHaveLength(3);
    expect(container.querySelectorAll(".nyc__confetti")).toHaveLength(20);
    expect(container.querySelector(".nyc__fx")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".nyc__glow")).not.toBeNull();
    expect(jest.getTimerCount()).toBe(1);
  });
});
