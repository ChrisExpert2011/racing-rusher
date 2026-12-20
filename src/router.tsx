import { createRoute, createRouter } from "@tanstack/react-router";
import { rootRoute } from "./routes/root";
import { HomePage } from "./routes/Home";
import { ShopPage } from "./routes/Shop";
import { ProductPage } from "./routes/Product";
import { CartPage } from "./routes/Cart";
import { CheckoutPage } from "./routes/Checkout";
import { WishlistPage } from "./routes/Wishlist";
import { CategoriesPage } from "./routes/Categories";
import { AboutPage } from "./routes/About";
import { ContactPage } from "./routes/Contact";
import { NotFoundPage } from "./routes/NotFound";
import { AdminPage } from "./routes/Admin";

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: HomePage });
const shopRoute = createRoute({ getParentRoute: () => rootRoute, path: "/shop", component: ShopPage });
const shopCategoryRoute = createRoute({ getParentRoute: () => rootRoute, path: "/shop/$categorySlug", component: ShopPage });
const productRoute = createRoute({ getParentRoute: () => rootRoute, path: "/products/$productId", component: ProductPage });
const cartRoute = createRoute({ getParentRoute: () => rootRoute, path: "/cart", component: CartPage });
const checkoutRoute = createRoute({ getParentRoute: () => rootRoute, path: "/checkout", component: CheckoutPage });
const wishlistRoute = createRoute({ getParentRoute: () => rootRoute, path: "/wishlist", component: WishlistPage });
const categoriesRoute = createRoute({ getParentRoute: () => rootRoute, path: "/categories", component: CategoriesPage });
const aboutRoute = createRoute({ getParentRoute: () => rootRoute, path: "/about", component: AboutPage });
const contactRoute = createRoute({ getParentRoute: () => rootRoute, path: "/contact", component: ContactPage });
const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin", component: AdminPage });

const routeTree = rootRoute.addChildren([
  indexRoute,
  shopRoute,
  shopCategoryRoute,
  productRoute,
  cartRoute,
  checkoutRoute,
  wishlistRoute,
  categoriesRoute,
  aboutRoute,
  contactRoute,
  adminRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultNotFoundComponent: NotFoundPage,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
