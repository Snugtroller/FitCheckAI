"""Backend-side product catalogue.

Mirrors the products in the Expo app (src/app/product/[id].tsx) so the app only
needs to send a product_id. Later this can move to a database.
"""

PRODUCTS: dict[str, dict] = {
    "1": {
        "name": "Wide-leg tailored pants",
        "category": "lower_body",
        "image": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=1000",
    },
    "2": {
        "name": "Relaxed linen shirt",
        "category": "upper_body",
        "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=1000",
    },
    "3": {
        "name": "Soft drape trousers",
        "category": "lower_body",
        "image": "https://images.unsplash.com/photo-1506629905607-d9e297d5e7b5?w=1000",
    },
    "4": {
        "name": "Minimal midi dress",
        "category": "dresses",
        "image": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000",
    },
}


def get_product(product_id: str) -> dict | None:
    return PRODUCTS.get(product_id)
