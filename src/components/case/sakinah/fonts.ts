import { Abhaya_Libre, Poppins } from "next/font/google";

/** The app's own two faces, used only inside the remade screens. */
export const poppins = Poppins({ variable: "--font-app", subsets: ["latin"], weight: ["400", "500", "600"], preload: false });
export const abhaya = Abhaya_Libre({ variable: "--font-app-serif", subsets: ["latin"], weight: ["700"], preload: false });
