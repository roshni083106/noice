import os
import re
import shutil

ROOT = r"C:\Users\Noor\.gemini\antigravity\scratch\noise-store"
PREVIEW = os.path.join(ROOT, "preview")
os.makedirs(PREVIEW, exist_ok=True)

# Copy images and stylesheet cleanly
dst_images = os.path.join(PREVIEW, "images")
if os.path.exists(dst_images):
    shutil.rmtree(dst_images)
shutil.copytree(os.path.join(ROOT, "public", "images"), dst_images)
shutil.copy2(os.path.join(ROOT, "src", "styles", "index.css"), os.path.join(PREVIEW, "styles.css"))

# Concatenate real React JS modules in dependency order, stripping ES import/export syntax cleanly
ORDER = [
    "src/data/products.js",
    "src/components/Icons.jsx",
    "src/components/SectionDrawer.jsx",
    "src/context/StoreContext.jsx",
    "src/components/Header.jsx",
    "src/components/Hero.jsx",
    "src/components/CategoryGrid.jsx",
    "src/components/ProductCard.jsx",
    "src/components/CatalogSection.jsx",
    "src/components/SaleBanner.jsx",
    "src/components/TrustStrip.jsx",
    "src/components/ProductPage.jsx",
    "src/components/WalletOffersView.jsx",
    "src/components/BagDrawer.jsx",
    "src/components/WishlistDrawer.jsx",
    "src/components/CheckoutView.jsx",
    "src/components/LoginView.jsx",
    "src/components/AccountView.jsx",
    "src/components/SettingsView.jsx",
    "src/components/AdminView.jsx",
    "src/components/Footer.jsx",
    "src/components/Toast.jsx",
    "src/App.jsx",
]

chunks = [
    "const { createContext, useContext, useState, useEffect, useMemo, useRef } = React;",
    "const { createRoot } = ReactDOM;",
]

for rel in ORDER:
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        code = f.read()
    # Remove import statements (single and multiline)
    code = re.sub(r"^\s*import[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", code, flags=re.MULTILINE)
    code = re.sub(r"^\s*import\s+['\"][^'\"]+['\"];?\s*$", "", code, flags=re.MULTILINE)
    # Remove export keywords
    code = re.sub(r"^\s*export\s+default\s+", "", code, flags=re.MULTILINE)
    code = re.sub(r"^\s*export\s+(?=(const|function|class)\b)", "", code, flags=re.MULTILINE)
    chunks.append(f"\n// === {rel} ===\n" + code.strip())

chunks.append(
    "\ncreateRoot(document.getElementById('root')).render("
    "<React.StrictMode><App /></React.StrictMode>);"
)

bundle_jsx = "\n\n".join(chunks)

html = f"""<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Noise — Smart Watches, Earbuds, Headphones, Speakers &amp; Fitness Trackers</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script type="text/babel" data-presets="react">
{bundle_jsx}
    </script>
  </body>
</html>
"""

with open(os.path.join(PREVIEW, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)

print("Standalone React preview generated at:", os.path.join(PREVIEW, "index.html"))
