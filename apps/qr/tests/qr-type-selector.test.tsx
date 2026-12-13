import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QRTypeSelector } from "@/components/qr/qr-type-selector";
import { QR_TYPES } from "@/constants/qr-types";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/create",
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  replace.mockClear();
});

describe("QRTypeSelector", () => {
  it("shows every type up front, with no menu to open", () => {
    render(<QRTypeSelector value="url" />);
    expect(screen.getAllByRole("radio")).toHaveLength(QR_TYPES.length);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    for (const type of ["Phone", "SMS", "Location"]) {
      expect(screen.getByRole("radio", { name: type })).toBeInTheDocument();
    }
  });

  it("replaces the URL with the selected type, without adding history entries", async () => {
    const user = userEvent.setup();
    render(<QRTypeSelector value="url" />);

    await user.click(screen.getByRole("radio", { name: "Wi-Fi" }));

    expect(replace).toHaveBeenCalledWith("/create?type=wifi", { scroll: false });
  });

  it("checks exactly the option matching the current value", () => {
    render(<QRTypeSelector value="vcard" />);
    const checked = screen.getAllByRole("radio").filter((radio) => (radio as HTMLInputElement).checked);
    expect(checked).toHaveLength(1);
    expect(checked[0]).toHaveAccessibleName("Contact");
  });
});
