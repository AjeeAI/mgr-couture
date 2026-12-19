export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const FOUNDER = "Akindoyin Akinbode Bankole";

export const INSTAGRAM = { url: "https://www.instagram.com/mgrcouture", handle: "@mgrcouture" };

const CLOUD = "https://res.cloudinary.com/hewpj3ti/image/upload";

export const IMAGES = {
  logo: `${CLOUD}/v1785046551/mgr_logo_cropped_tua45d.png`,
  hero: `${CLOUD}/v1784989461/bg_image_zwjcjc.png`,
  story: `${CLOUD}/v1785047281/about_image_zuooi6.png`,
  garmentFallback: `${CLOUD}/v1785046898/dress1_ywli2j.png`,
};
