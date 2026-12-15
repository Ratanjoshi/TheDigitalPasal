import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShopProvider } from "@/context/ShopContext";
import { Header } from "@/components/layout/Header";
import { ProductListing } from "@/components/product/ProductListing";
import { ProductDetail } from "@/components/product/ProductDetail";
import { CheckoutPage } from "@/components/pages/CheckoutPage";
import HomePage from "@/app/page";
import { products } from "@/data/catalog";

const push = vi.fn();
const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

const inStock = products.find((product) => product.stock > 0)!;

function renderWithShop(ui: React.ReactNode) {
  return render(<ShopProvider>{ui}</ShopProvider>);
}

beforeEach(() => {
  push.mockClear();
  replace.mockClear();
  localStorage.clear();
});

describe("header", () => {
  it("sends a search to the search page", async () => {
    renderWithShop(<Header />);
    const user = userEvent.setup();
    await user.type(screen.getAllByLabelText("Search products")[0]!, "phone");
    await user.click(screen.getAllByRole("button", { name: "Search" })[0]!);
    expect(push).toHaveBeenCalledWith("/search?q=phone");
  });

  it("sends an empty search to the shop", async () => {
    renderWithShop(<Header />);
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("button", { name: "Search" })[0]!);
    expect(push).toHaveBeenCalledWith("/shop");
  });
});

describe("product listing", () => {
  it("shows every product when nothing is filtered", () => {
    const { container } = renderWithShop(<ProductListing search={{}} basePath="/shop" />);
    expect(container.textContent).toContain(`${products.length} product`);
  });

  it("writes the chosen sort into the URL", async () => {
    renderWithShop(<ProductListing search={{}} basePath="/shop" />);
    const user = userEvent.setup();
    await user.selectOptions(screen.getByRole("combobox", { name: "Sort products" }), "price-asc");
    expect(replace).toHaveBeenCalledWith("/shop?sort=price-asc", { scroll: false });
  });
});

describe("product detail", () => {
  it("adds to cart and toggles the wishlist", async () => {
    renderWithShop(<ProductDetail product={inStock} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Add to Cart" }));
    expect(await screen.findByRole("button", { name: "Added to cart" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add to wishlist" }));
    expect(screen.getByRole("button", { name: "Remove from wishlist" })).toBeInTheDocument();
  });

  it("Buy Now adds the item and opens checkout", async () => {
    renderWithShop(<ProductDetail product={inStock} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Buy Now" }));
    expect(push).toHaveBeenCalledWith("/checkout");
  });

  it("switches tabs", async () => {
    renderWithShop(<ProductDetail product={inStock} />);
    const user = userEvent.setup();
    const tab = screen.getByRole("tab", { name: "specifications" });
    await user.click(tab);
    expect(tab).toHaveAttribute("aria-selected", "true");
  });
});

describe("checkout", () => {
  it("shows validation errors for an empty form", async () => {
    renderWithShop(
      <>
        <ProductDetail product={inStock} />
        <CheckoutPage />
      </>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Add to Cart" }));
    await user.click(await screen.findByRole("button", { name: /Place Mock Order/ }));
    expect(await screen.findByText("Enter your full name (at least 3 characters).")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
  });

  it("places an order and opens the confirmation page", async () => {
    renderWithShop(
      <>
        <ProductDetail product={inStock} />
        <CheckoutPage />
      </>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Add to Cart" }));
    await user.type(await screen.findByLabelText(/Full Name/), "Test User");
    await user.type(screen.getByLabelText(/Email Address/), "test@example.com");
    await user.type(screen.getByLabelText(/Phone Number/), "9841234567");
    await user.selectOptions(screen.getByLabelText(/Province/), "Bagmati");
    await user.type(screen.getByLabelText(/District/), "Kathmandu");
    await user.type(screen.getByLabelText(/City/), "Kathmandu Metropolitan City");
    await user.type(screen.getByLabelText(/Complete Address/), "Street 1, ward 2");
    await user.click(screen.getByRole("button", { name: /Place Mock Order/ }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/order-success\?order=/)),
    );
  });
});

describe("home page", () => {
  it("renders the main storefront sections", () => {
    renderWithShop(<HomePage />);
    expect(screen.getByText("Shop by category")).toBeInTheDocument();
    expect(screen.getByText("Best sellers")).toBeInTheDocument();
    expect(screen.getByText("New arrivals")).toBeInTheDocument();
  });
});
