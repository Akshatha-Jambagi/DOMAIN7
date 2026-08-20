from product import Product


class ShoppingCart:
    def __init__(self):
        self.items = []

    def add_item(self, product, quantity):
        if not isinstance(product, Product):
            raise TypeError("product must be a Product instance")
        if quantity < 0:
            raise ValueError("Quantity cannot be negative")

        for item in self.items:
            if item["product"].id == product.id:
                item["quantity"] += quantity
                return

        self.items.append({"product": product, "quantity": quantity})

    def remove_item(self, product_id):
        self.items = [item for item in self.items if item["product"].id != product_id]

    def get_total(self):
        return sum(item["product"].price * item["quantity"] for item in self.items)

    def get_item_count(self):
        return sum(item["quantity"] for item in self.items)
