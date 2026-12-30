/* The only file you need to edit before selling. */
const CONFIG = {
  // "demo" = the version you put online. The download is made "full" by build-download.py.
  edition: "demo",

  price: "€5",

  // Your Gumroad product link, e.g. "https://yourname.gumroad.com/l/sketch"
  // Empty = the landing page says "On sale soon".
  gumroadUrl: "https://michaeladsgn.gumroad.com/l/police-sketch-party",

  // Gumroad product ID (shown in the product's licence key settings).
  // With it, buyers can also unlock the online version. Empty = online stays a demo.
  gumroadProductId: "",

  // The rules show our own animated example. To show a video instead, fill in the lines below. It starts by itself, without sound, with the credit under it.
  // Use your own clip, or someone else's only once they have said yes in writing. Credit alone is not permission.
  exampleVideo: "",      // a file in this folder, e.g. "example.mp4"
  exampleCredit: "",     // e.g. "@name"
  exampleCreditUrl: "",  // e.g. "https://www.tiktok.com/@name"

  // Or play it from TikTok: full link "https://www.tiktok.com/@name/video/1234567890". Needs internet.
  tiktokUrl: "",

  // How many characters of their own people can add in the online demo
  freePhotos: 3
};
