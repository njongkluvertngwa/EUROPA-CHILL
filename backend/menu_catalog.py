"""
Authoritative Server-Side Menu Catalog & Delivery Fee Schedule (FCFA).
Clients send item IDs, quantities, and option labels; the backend computes
authoritative prices so attackers cannot tamper with order totals.
"""

from typing import Dict, Tuple

MENU_PRICES: Dict[str, Tuple[str, int]] = {
    "plantains-chicken-wings": ("Golden Fried Plantains & Crispy Spiced Chicken Wings", 4500),
    "rice-shrimps-stew": ("Coastal Rich Rice & Jumbo Shrimps Stew", 6000),
    "molyko-flame-grilled-platter": ("Molyko Late-Night Flame-Grilled Platter", 12500),
    "all-you-can-eat-feast": ("Europa Grand Group Fiesta Board", 22000),
    "grilled-bar-fish-special": ("Aya Avenue Whole Chargrilled Bar Fish", 7500),
    "vegan-ndole-delight": ("Plant-Based Ndolé Royale & Sweet Dodo", 5000),
    "grilled-plantain-mushroom-skewers": ("Glazed Plantain & Portobello Mushroom Skewers", 3800),
    "fako-green-superfood-bowl": ("Mount Fako Botanical Quinoa & Avocado Salad", 4500),
    "vegan-egusi-spinach-pot": ("Savory Melon Seed (Egusi) & Forest Greens Stew", 4800),
    "europa-24hr-breakfast-club": ("Europa 24/7 Full Hangover Breakfast Club", 4000),
    "fluffy-crepes-tropical-fruit": ("Golden Sweet Crepes with Warm Caramel & Seasonal Fruits", 3200),
    "loaded-cheddar-fries-bacon": ("Molyko Loaded Truffle Cheese Fries", 3500),
    "crispy-spring-rolls-samosas": ("Street & Chic Crispy Samosas & Spring Rolls Platter", 3000),
    "aya-sunset-spritz": ("Aya Sunset Spritz (Signature Chandelier)", 3500),
    "buea-midnight-espresso-martini": ("Buea Midnight Espresso Martini", 4000),
    "fako-smoky-old-fashioned": ("Mount Fako Smoked Bourbon Old Fashioned", 4500),
    "molyko-passion-mojito": ("Molyko Passion & Mint Rum Mojito", 3500),
    "kadji-beer-chilled": ("Kadji Beer / Beaufort Lager (Ice Cold)", 1500),
    "guinness-smooth-chilled": ("Guinness Foreign Extra Stout (65cl)", 1800),
    "hennessy-vs-glass-bottle": ("Hennessy VS Cognac (Pour / Bottle)", 6000),
    "europa-fresh-hibiscus-folere": ("Europa Artisan Spiced Foléré (Bissap Fizz)", 1500),
    "creamy-tropical-avocado-smoothie": ("Buea Green Valley Velvet Smoothie", 2500),
    "artisanal-cappuccino-latte": ("Artisanal Mount Cameroon Roast Cappuccino", 2000),
}

OPTION_SURCHARGES: Dict[str, int] = {
    "Suya Pepper Dry Rub (Spicy)": 300,
    "Extra Ripe Plantains": 1500,
    "Crispy Potato Wedges": 1500,
    "Spicy Coleslaw": 800,
    "Smoky Party Jollof Rice": 500,
    "Fried Vegetable Rice": 500,
    "Double Shrimps Portion (+6 pcs)": 3000,
    "Extra Beef Brochettes (+3 Skewers)": 2500,
}

DELIVERY_FEES: Dict[str, int] = {
    "Molyko (Aya Ave, UB Junction, Checkpoint)": 500,
    "UB Junction & Dirty South Campus Area": 500,
    "Bonduma & Sandpit": 1000,
    "Great Soppo & Clerks Quarters": 1000,
    "Mile 17 & Motor Park Hub": 1000,
    "Bokwango & Bova": 1500,
    "Buea Town & Government Station": 1500,
}


def compute_authoritative_order_total(
    items: list,
    fulfillment_type: str,
    delivery_neighborhood: str | None = None,
) -> tuple[int, int, int, list[dict]]:
    """
    Recompute subtotal, delivery fee, and grand total strictly on the server.
    Raises ValueError on unknown items or invalid quantities.
    """
    if not items or len(items) > 50:
        raise ValueError("Order must contain between 1 and 50 line items.")

    subtotal = 0
    verified_items = []
    for entry in items:
        item_id = entry.item_id
        qty = entry.quantity
        if item_id not in MENU_PRICES:
            raise ValueError(f"Unknown menu item: {item_id}")
        if qty < 1 or qty > 50:
            raise ValueError(f"Invalid quantity for {item_id}")

        item_name, base_price = MENU_PRICES[item_id]
        unit_price = base_price
        if entry.selected_options:
            for _, opt_label in entry.selected_options.items():
                unit_price += OPTION_SURCHARGES.get(opt_label, 0)

        subtotal += unit_price * qty
        verified_items.append({
            "item_id": item_id,
            "item_name": item_name,
            "quantity": qty,
            "unit_price": unit_price,
            "selected_options": entry.selected_options or {},
            "instructions": entry.special_instructions or "",
        })

    delivery_fee = 0
    if fulfillment_type == "delivery":
        if not delivery_neighborhood or delivery_neighborhood not in DELIVERY_FEES:
            raise ValueError("Invalid delivery neighborhood selected.")
        delivery_fee = DELIVERY_FEES[delivery_neighborhood]

    return subtotal, delivery_fee, subtotal + delivery_fee, verified_items
