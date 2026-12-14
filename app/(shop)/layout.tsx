import { CartProvider } from "@/components/CartProvider";
import CartDrawer from "@/components/CartDrawer";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <CartProvider>
      <Header announce={s["announce.text"]} />
      <main>{children}</main>
      <Footer s={s} />
      <CartDrawer />
      <WhatsAppButton number={s["contact.whatsapp"]} message={s["whatsapp.message"]} />
    </CartProvider>
  );
}
