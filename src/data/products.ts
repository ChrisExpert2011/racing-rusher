export type Spec = { label: string; value: string };

export type Review = {
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  badge?: "New" | "Hot" | "Deal" | "Elite";
  stock: number;
  color: string;
  description: string;
  highlights: string[];
  specs: Spec[];
  reviews: Review[];
};

export type Category = {
  slug: string;
  name: string;
  tagline: string;
  image: string;
  color: string;
};

const photo = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const categories: Category[] = [
  {
    slug: "laptops",
    name: "Laptops",
    tagline: "Power that goes wherever you do",
    image: photo("photo-1496181133206-80ce9b88a853", 1200),
    color: "#5b8cff",
  },
  {
    slug: "desktops",
    name: "Desktops",
    tagline: "Pre-built performance, zero compromise",
    image: photo("photo-1587831990711-23ca6441447b", 1200),
    color: "#8b5cf6",
  },
  {
    slug: "components",
    name: "Components",
    tagline: "The parts that make it yours",
    image: photo("photo-1587202372634-32705e3bf49c", 1200),
    color: "#00d4ff",
  },
  {
    slug: "monitors",
    name: "Monitors",
    tagline: "See every detail, feel every frame",
    image: photo("photo-1527443224154-c4a3942d3acf", 1200),
    color: "#ff6b9d",
  },
  {
    slug: "peripherals",
    name: "Peripherals",
    tagline: "Precision at your fingertips",
    image: photo("photo-1587829741301-dc798b83add3", 1200),
    color: "#ffb457",
  },
  {
    slug: "accessories",
    name: "Accessories",
    tagline: "Finish the setup your way",
    image: photo("photo-1505740420928-5e560c06d30e", 1200),
    color: "#34d399",
  },
];

const review = (author: string, rating: number, title: string, body: string, date: string): Review => ({
  author,
  rating,
  title,
  body,
  date,
});

export const products: Product[] = [
  {
    id: "nova-blade-16",
    name: "NOVA Blade 16",
    brand: "NOVA",
    category: "laptops",
    subcategory: "Gaming Laptop",
    price: 2499,
    oldPrice: 2799,
    rating: 4.8,
    reviewCount: 214,
    images: [photo("photo-1541807084-5c52b6b3adef"), photo("photo-1593642632823-8f785ba67e45"), photo("photo-1496181133206-80ce9b88a853")],
    badge: "Hot",
    stock: 12,
    color: "#5b8cff",
    description:
      "A 16-inch performance flagship built for creators and competitive players. The Blade 16 pairs a next-gen RTX GPU with a vapour-chamber cooling system that stays quiet under load.",
    highlights: ["240Hz OLED display", "RTX 4070 / 4080 options", "Vapour chamber cooling", "All-metal chassis"],
    specs: [
      { label: "Display", value: '16" 2560×1600 OLED, 240Hz' },
      { label: "Processor", value: "Intel Core i9-14900HX" },
      { label: "Graphics", value: "NVIDIA RTX 4080 12GB" },
      { label: "Memory", value: "32GB DDR5-5600" },
      { label: "Storage", value: "2TB NVMe Gen4 SSD" },
      { label: "Weight", value: "1.95 kg" },
    ],
    reviews: [
      review("Marcus T.", 5, "An absolute beast", "Runs every game at ultra settings and stays remarkably quiet. The OLED panel is gorgeous.", "2026-09-14"),
      review("Priya S.", 4, "Great for editing too", "Premiere and Blender fly. Battery life is the only compromise on a machine this powerful.", "2026-08-30"),
    ],
  },
  {
    id: "nova-air-14",
    name: "NOVA Air 14",
    brand: "NOVA",
    category: "laptops",
    subcategory: "Ultrabook",
    price: 1499,
    rating: 4.7,
    reviewCount: 168,
    images: [photo("photo-1517336714731-489689fd1ca8"), photo("photo-1496181133206-80ce9b88a853")],
    badge: "New",
    stock: 24,
    color: "#8b5cf6",
    description:
      "Impossibly thin, surprisingly powerful. The Air 14 is crafted from recycled aluminium and built for long days away from a plug.",
    highlights: ["18-hour battery", "1.24 kg", "Intel Core Ultra 7", "Adaptive 120Hz display"],
    specs: [
      { label: "Display", value: '14" 2880×1800, 120Hz' },
      { label: "Processor", value: "Intel Core Ultra 7 155H" },
      { label: "Graphics", value: "Intel Arc integrated" },
      { label: "Memory", value: "16GB LPDDR5x" },
      { label: "Storage", value: "1TB NVMe SSD" },
      { label: "Weight", value: "1.24 kg" },
    ],
    reviews: [
      review("Elena R.", 5, "Perfect work laptop", "Light, fast and the battery genuinely lasts all day.", "2026-10-02"),
    ],
  },
  {
    id: "lumen-studio-15",
    name: "Lumen Studio 15",
    brand: "Lumen",
    category: "laptops",
    subcategory: "Creator Laptop",
    price: 3199,
    rating: 4.9,
    reviewCount: 96,
    images: [photo("photo-1588872657578-7efd1f1555ed"), photo("photo-1618366712010-f4ae9c647dcb")],
    badge: "Elite",
    stock: 7,
    color: "#00d4ff",
    description:
      "Colour-accurate 4K mini-LED display, calibrated at the factory, with a dedicated GPU for rendering and grading on location.",
    highlights: ["100% DCI-P3 mini-LED", "Factory calibrated", "SDR & HDR workflows", "Six-speaker array"],
    specs: [
      { label: "Display", value: '15.3" 3456×2234 mini-LED, 120Hz' },
      { label: "Processor", value: "Apple M4 Max" },
      { label: "Graphics", value: "16-core GPU" },
      { label: "Memory", value: "36GB unified" },
      { label: "Storage", value: "2TB SSD" },
      { label: "Weight", value: "2.1 kg" },
    ],
    reviews: [
      review("David K.", 5, "Best screen I've used", "Colour accuracy is outstanding straight out of the box.", "2026-07-21"),
    ],
  },
  {
    id: "forge-rig-rtx",
    name: "Forge Rig RTX",
    brand: "Forge",
    category: "desktops",
    subcategory: "Gaming Desktop",
    price: 2899,
    oldPrice: 3199,
    rating: 4.8,
    reviewCount: 142,
    images: [photo("photo-1587831990711-23ca6441447b"), photo("photo-1587202372775-e229f172b9d7")],
    badge: "Deal",
    stock: 9,
    color: "#ff6b9d",
    description:
      "A ready-to-play tower with a clean cable layout, tempered-glass side panel and tool-free upgrades. Built and stress-tested by our technicians.",
    highlights: ["RTX 4070 Ti Super", "Liquid-cooled i7", "Tool-free upgrades", "3-year warranty"],
    specs: [
      { label: "Processor", value: "Intel Core i7-14700K" },
      { label: "Graphics", value: "NVIDIA RTX 4070 Ti Super 16GB" },
      { label: "Memory", value: "32GB DDR5-6000 RGB" },
      { label: "Storage", value: "2TB NVMe Gen4" },
      { label: "Cooling", value: "240mm AIO liquid" },
      { label: "Power", value: "850W 80+ Gold" },
    ],
    reviews: [
      review("Tom B.", 5, "Plug and play perfection", "Arrived well packaged, booted first time and runs everything at 1440p Ultra.", "2026-09-02"),
    ],
  },
  {
    id: "forge-core-mini",
    name: "Forge Core Mini",
    brand: "Forge",
    category: "desktops",
    subcategory: "Mini PC",
    price: 899,
    rating: 4.5,
    reviewCount: 73,
    images: [photo("photo-1593640408182-31c70c8268f5")],
    stock: 31,
    color: "#34d399",
    description:
      "A compact desktop that disappears under a monitor but handles everyday work, streaming and light creative tasks with ease.",
    highlights: ["Under 1 litre", "Whisper quiet", "Dual 4K output", "VESA mountable"],
    specs: [
      { label: "Processor", value: "AMD Ryzen 7 8840U" },
      { label: "Graphics", value: "Radeon 780M integrated" },
      { label: "Memory", value: "16GB LPDDR5x" },
      { label: "Storage", value: "512GB NVMe SSD" },
      { label: "Ports", value: "USB4, HDMI 2.1, 2.5GbE" },
    ],
    reviews: [
      review("Ana L.", 4, "Great little machine", "Perfect for a tidy home-office setup.", "2026-06-18"),
    ],
  },
  {
    id: "titan-x-gpu",
    name: "Titan X RTX 4080 Super",
    brand: "Titan",
    category: "components",
    subcategory: "Graphics Card",
    price: 1399,
    oldPrice: 1549,
    rating: 4.9,
    reviewCount: 187,
    images: [photo("photo-1587202372634-32705e3bf49c"), photo("photo-1625842268584-8f3296236761")],
    badge: "Deal",
    stock: 15,
    color: "#00d4ff",
    description:
      "A triple-slot cooling solution with a vapour chamber and 3.5-slot heatsink. Built for sustained 4K gaming and heavy GPU workloads.",
    highlights: ["16GB GDDR6X", "Triple-fan cooling", "DLSS 3.5", "Metal backplate"],
    specs: [
      { label: "GPU", value: "NVIDIA RTX 4080 Super" },
      { label: "Memory", value: "16GB GDDR6X" },
      { label: "Boost clock", value: "2610 MHz" },
      { label: "Interface", value: "PCIe 4.0 x16" },
      { label: "Power", value: "320W TGP" },
      { label: "Outputs", value: "3× DP 1.4, HDMI 2.1" },
    ],
    reviews: [
      review("Chris P.", 5, "Worth every penny", "Cool and quiet even in a small case. 4K at 120fps is effortless.", "2026-10-11"),
    ],
  },
  {
    id: "titan-r9-cpu",
    name: "Titan R9 7950X3D",
    brand: "Titan",
    category: "components",
    subcategory: "Processor",
    price: 649,
    rating: 4.8,
    reviewCount: 121,
    images: [photo("photo-1555617981-dac3880eac6e")],
    badge: "Hot",
    stock: 18,
    color: "#ffb457",
    description:
      "3D V-Cache technology delivers class-leading gaming performance while 16 cores tear through productivity workloads.",
    highlights: ["16 cores / 32 threads", "96MB L3 cache", "5.7GHz boost", "AM5 platform"],
    specs: [
      { label: "Cores / Threads", value: "16 / 32" },
      { label: "Boost clock", value: "Up to 5.7 GHz" },
      { label: "Cache", value: "96MB L3" },
      { label: "Socket", value: "AM5" },
      { label: "TDP", value: "120W" },
    ],
    reviews: [
      review("Sam W.", 5, "Incredible FPS gains", "Paired with a 4090 and my 1% lows are finally smooth.", "2026-05-29"),
    ],
  },
  {
    id: "velocity-ddr5",
    name: "Velocity 32GB DDR5-6000",
    brand: "Velocity",
    category: "components",
    subcategory: "Memory",
    price: 149,
    oldPrice: 179,
    rating: 4.6,
    reviewCount: 88,
    images: [photo("photo-1541029071515-84cc54f84dc5")],
    badge: "Deal",
    stock: 54,
    color: "#8b5cf6",
    description:
      "Low-latency DDR5 with a clean heat spreader and EXPO profiles that boot first time on AMD and Intel platforms.",
    highlights: ["32GB dual channel", "CL30 latency", "EXPO & XMP", "Low-profile height"],
    specs: [
      { label: "Capacity", value: "32GB (2×16GB)" },
      { label: "Speed", value: "DDR5-6000" },
      { label: "Latency", value: "CL30" },
      { label: "Voltage", value: "1.35V" },
    ],
    reviews: [
      review("Leo M.", 5, "Stable and fast", "Booted EXPO immediately, no tweaking needed.", "2026-04-12"),
    ],
  },
  {
    id: "apex-gen4-ssd",
    name: "Apex 2TB Gen4 NVMe",
    brand: "Apex",
    category: "components",
    subcategory: "Storage",
    price: 179,
    rating: 4.7,
    reviewCount: 203,
    images: [photo("photo-1552800085-9bbc4d4a5f70")],
    stock: 67,
    color: "#34d399",
    description:
      "PCIe Gen4 speeds with a graphene heat spreader for sustained performance in gaming and content creation.",
    highlights: ["7,400 MB/s read", "2TB capacity", "DRAM cache", "5-year warranty"],
    specs: [
      { label: "Capacity", value: "2TB" },
      { label: "Interface", value: "PCIe 4.0 NVMe" },
      { label: "Read speed", value: "Up to 7,400 MB/s" },
      { label: "Write speed", value: "Up to 6,800 MB/s" },
      { label: "Endurance", value: "1,200 TBW" },
    ],
    reviews: [
      review("Nina F.", 5, "Transfers are instant", "Game load times dropped dramatically.", "2026-03-08"),
    ],
  },
  {
    id: "nova-mobo-x670",
    name: "NOVA Board X670 Elite",
    brand: "NOVA",
    category: "components",
    subcategory: "Motherboard",
    price: 329,
    rating: 4.6,
    reviewCount: 64,
    images: [photo("photo-1587202372634-32705e3bf49c")],
    stock: 22,
    color: "#5b8cff",
    description:
      "An ATX board with 16+2 power stages, toolless M.2 installation and a polished BIOS built for overclocking.",
    highlights: ["16+2 VRM", "PCIe 5.0", "Toolless M.2", "2.5GbE LAN"],
    specs: [
      { label: "Socket", value: "AM5" },
      { label: "Chipset", value: "AMD X670E" },
      { label: "Form factor", value: "ATX" },
      { label: "Memory", value: "4× DDR5, up to 192GB" },
      { label: "M.2 slots", value: "4" },
    ],
    reviews: [
      review("Owen J.", 5, "Solid board", "Everything worked out of the box and the BIOS is excellent.", "2026-02-19"),
    ],
  },
  {
    id: "vision-27-oled",
    name: "Vision 27 OLED",
    brand: "Vision",
    category: "monitors",
    subcategory: "Gaming Monitor",
    price: 999,
    oldPrice: 1199,
    rating: 4.9,
    reviewCount: 156,
    images: [photo("photo-1527443224154-c4a3942d3acf")],
    badge: "Deal",
    stock: 11,
    color: "#ff6b9d",
    description:
      "A 27-inch QD-OLED panel with a 240Hz refresh rate and 0.03ms response time. Perfect blacks, blinding highlights, zero smearing.",
    highlights: ["240Hz QD-OLED", "0.03ms response", "True 10-bit colour", "USB-C 90W"],
    specs: [
      { label: "Panel", value: '27" QD-OLED' },
      { label: "Resolution", value: "2560×1440" },
      { label: "Refresh rate", value: "240Hz" },
      { label: "Response", value: "0.03ms GtG" },
      { label: "Colour", value: "99% DCI-P3" },
      { label: "Connectivity", value: "HDMI 2.1, DP 1.4, USB-C" },
    ],
    reviews: [
      review("Jordan D.", 5, "Game changing", "The black levels are unreal. I will never go back to LCD.", "2026-11-01"),
    ],
  },
  {
    id: "vision-32-4k",
    name: "Vision 32 4K Pro",
    brand: "Vision",
    category: "monitors",
    subcategory: "Productivity Monitor",
    price: 749,
    rating: 4.7,
    reviewCount: 91,
    images: [photo("photo-1593640408182-31c70c8268f5")],
    stock: 19,
    color: "#00d4ff",
    description:
      "A colour-critical 32-inch 4K IPS display with a built-in colour calibrator and single-cable USB-C connectivity.",
    highlights: ["4K IPS Black", "98% DCI-P3", "USB-C 96W", "Built-in calibrator"],
    specs: [
      { label: "Panel", value: '32" IPS Black' },
      { label: "Resolution", value: "3840×2160" },
      { label: "Refresh rate", value: "60Hz" },
      { label: "Colour", value: "98% DCI-P3, ΔE<1" },
      { label: "Connectivity", value: "USB-C, HDMI, DP" },
    ],
    reviews: [
      review("Rachel A.", 5, "Ideal for photo work", "Plenty of room and the colour is spot on.", "2026-08-07"),
    ],
  },
  {
    id: "keystone-mech-75",
    name: "Keystone Mech 75",
    brand: "Keystone",
    category: "peripherals",
    subcategory: "Keyboard",
    price: 189,
    rating: 4.8,
    reviewCount: 229,
    images: [photo("photo-1587829741301-dc798b83add3"), photo("photo-1616588589676-62b3bd4ff6d2")],
    badge: "Hot",
    stock: 43,
    color: "#ffb457",
    description:
      "A compact 75% mechanical keyboard with gasket mounting, hot-swappable switches and a satisfyingly muted sound profile.",
    highlights: ["Gasket mounted", "Hot-swappable", "Tri-mode wireless", "South-facing RGB"],
    specs: [
      { label: "Layout", value: "75% (82 keys)" },
      { label: "Switches", value: "Hot-swap, 5-pin" },
      { label: "Connection", value: "2.4GHz / BT / USB-C" },
      { label: "Battery", value: "4,000 mAh" },
      { label: "Weight", value: "1.1 kg" },
    ],
    reviews: [
      review("Alex H.", 5, "Sounds fantastic", "The stock sound is better than most modded boards.", "2026-10-23"),
    ],
  },
  {
    id: "glide-pro-mouse",
    name: "Glide Pro Wireless",
    brand: "Glide",
    category: "peripherals",
    subcategory: "Mouse",
    price: 139,
    rating: 4.7,
    reviewCount: 176,
    images: [photo("photo-1527864550417-7fd91fc51a46")],
    stock: 58,
    color: "#5b8cff",
    description:
      "A 58g wireless esports mouse with a flagship sensor and low-latency 2.4GHz connection that feels indistinguishable from wired.",
    highlights: ["58g weight", "30K DPI sensor", "1ms wireless", "80-hour battery"],
    specs: [
      { label: "Sensor", value: "30,000 DPI optical" },
      { label: "Weight", value: "58g" },
      { label: "Polling", value: "1000Hz" },
      { label: "Battery", value: "Up to 80 hours" },
    ],
    reviews: [
      review("Mika T.", 5, "Feels weightless", "Flick shots feel effortless and the battery lasts forever.", "2026-09-27"),
    ],
  },
  {
    id: "sonar-headset",
    name: "Sonar Studio Headset",
    brand: "Sonar",
    category: "peripherals",
    subcategory: "Headset",
    price: 229,
    oldPrice: 269,
    rating: 4.6,
    reviewCount: 134,
    images: [photo("photo-1505740420928-5e560c06d30e")],
    badge: "Deal",
    stock: 27,
    color: "#8b5cf6",
    description:
      "Planar magnetic drivers deliver exceptional detail for both competitive gaming and critical listening, with a broadcast-quality boom mic.",
    highlights: ["Planar magnetic drivers", "Detachable boom mic", "USB-C & 3.5mm", "Memory foam cushions"],
    specs: [
      { label: "Drivers", value: "50mm planar magnetic" },
      { label: "Frequency", value: "20Hz – 40kHz" },
      { label: "Connection", value: "USB-C / 3.5mm" },
      { label: "Weight", value: "318g" },
    ],
    reviews: [
      review("Casey V.", 5, "Amazing imaging", "Positional audio is incredibly precise.", "2026-07-15"),
    ],
  },
  {
    id: "nova-webcam-4k",
    name: "NOVA Cam 4K",
    brand: "NOVA",
    category: "accessories",
    subcategory: "Webcam",
    price: 169,
    rating: 4.5,
    reviewCount: 82,
    images: [photo("photo-1587825140708-dfaf72ae4b04")],
    stock: 36,
    color: "#34d399",
    description:
      "A 4K webcam with AI framing, auto light correction and a privacy shutter, in a compact anodised-aluminium body.",
    highlights: ["True 4K sensor", "AI auto-framing", "Privacy shutter", "Plug and play"],
    specs: [
      { label: "Resolution", value: "3840×2160 @ 30fps" },
      { label: "Sensor", value: "1/2.3\" CMOS" },
      { label: "Field of view", value: "78° adjustable" },
      { label: "Connection", value: "USB-C" },
    ],
    reviews: [
      review("Sophie N.", 4, "Crisp video", "Great image quality even in a dim room.", "2026-06-04"),
    ],
  },
  {
    id: "pulse-speaker",
    name: "Pulse Desktop Speaker Duo",
    brand: "Pulse",
    category: "accessories",
    subcategory: "Speakers",
    price: 299,
    rating: 4.7,
    reviewCount: 67,
    images: [photo("photo-1608043152269-423dbba4e7e1")],
    badge: "New",
    stock: 20,
    color: "#ff6b9d",
    description:
      "A stereo pair with a warm, detailed sound signature, Bluetooth 5.3 and a physical dial for effortless volume control.",
    highlights: ["60W RMS", "Bluetooth 5.3", "Analogue & USB input", "Walnut finish"],
    specs: [
      { label: "Output", value: "60W RMS total" },
      { label: "Drivers", value: "4\" woofer + silk tweeter" },
      { label: "Connection", value: "BT 5.3, USB-C, RCA" },
    ],
    reviews: [
      review("Greg S.", 5, "Sounds bigger than it looks", "Excellent for a desktop setup.", "2026-11-12"),
    ],
  },
  {
    id: "forge-chair",
    name: "Forge Ergonomic Chair",
    brand: "Forge",
    category: "accessories",
    subcategory: "Furniture",
    price: 449,
    oldPrice: 529,
    rating: 4.6,
    reviewCount: 118,
    images: [photo("photo-1598550476439-6847785fcea6")],
    badge: "Deal",
    stock: 14,
    color: "#00d4ff",
    description:
      "A fully adjustable mesh task chair with adaptive lumbar support and a breathable back that keeps you comfortable through long sessions.",
    highlights: ["Adaptive lumbar", "4D armrests", "Breathable mesh", "5-year warranty"],
    specs: [
      { label: "Backrest", value: "Breathable mesh" },
      { label: "Lumbar", value: "Adaptive, height adjustable" },
      { label: "Armrests", value: "4D adjustable" },
      { label: "Weight capacity", value: "136 kg" },
    ],
    reviews: [
      review("Daniel O.", 5, "Worth the upgrade", "My back feels better after long workdays.", "2026-05-16"),
    ],
  },
  {
    id: "nova-tablet-11",
    name: "NOVA Tab 11",
    brand: "NOVA",
    category: "accessories",
    subcategory: "Tablet",
    price: 529,
    rating: 4.4,
    reviewCount: 74,
    images: [photo("photo-1544244015-0df4b3ffc6b0")],
    stock: 29,
    color: "#8b5cf6",
    description:
      "An 11-inch tablet for notes, sketches and streaming, with a laminated 120Hz display and all-day battery life.",
    highlights: ["120Hz laminated display", "256GB storage", "8-hour battery", "Optional keyboard"],
    specs: [
      { label: "Display", value: '11" 2360×1640, 120Hz' },
      { label: "Storage", value: "256GB" },
      { label: "Battery", value: "8,000 mAh" },
      { label: "Weight", value: "466g" },
    ],
    reviews: [
      review("Hana Y.", 4, "Great for notes", "Pairing it with the keyboard makes it a proper little workstation.", "2026-04-28"),
    ],
  },
  {
    id: "cooling-aio-360",
    name: "Frostline 360 AIO",
    brand: "Frostline",
    category: "components",
    subcategory: "Cooling",
    price: 189,
    rating: 4.7,
    reviewCount: 103,
    images: [photo("photo-1555617981-dac3880eac6e")],
    stock: 33,
    color: "#00d4ff",
    description:
      "A 360mm all-in-one liquid cooler with an infinity-mirror pump head and three silent, high-static-pressure fans.",
    highlights: ["360mm radiator", "Infinity mirror pump", "Silent PWM fans", "6-year warranty"],
    specs: [
      { label: "Radiator", value: "360 × 120 × 27mm" },
      { label: "Fans", value: "3× 120mm PWM" },
      { label: "Noise", value: "Up to 28 dBA" },
      { label: "Sockets", value: "LGA1700, AM5" },
    ],
    reviews: [
      review("Ben R.", 5, "Runs cool and quiet", "Dropped my CPU temps by 15 degrees.", "2026-08-19"),
    ],
  },
  {
    id: "psu-850-gold",
    name: "Volta 850W Gold",
    brand: "Volta",
    category: "components",
    subcategory: "Power Supply",
    price: 139,
    rating: 4.8,
    reviewCount: 95,
    images: [photo("photo-1587202372634-32705e3bf49c")],
    stock: 41,
    color: "#ffb457",
    description:
      "A fully modular 850W supply with ATX 3.1 support and a native 12V-2×6 cable for modern graphics cards.",
    highlights: ["80+ Gold", "Fully modular", "ATX 3.1", "Native 12V-2×6"],
    specs: [
      { label: "Wattage", value: "850W" },
      { label: "Efficiency", value: "80 PLUS Gold" },
      { label: "Modular", value: "Fully modular" },
      { label: "Warranty", value: "10 years" },
    ],
    reviews: [
      review("Ivy C.", 5, "Rock solid", "Quiet fan and clean cabling made the build a breeze.", "2026-03-30"),
    ],
  },
];

export const brands = Array.from(new Set(products.map((p) => p.brand))).sort();

export const getProduct = (id: string) => products.find((p) => p.id === id);

export const relatedProducts = (product: Product, limit = 4) =>
  products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(products.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, limit);

export const categoryCount = (slug: string) => products.filter((p) => p.category === slug).length;
