# Import unittest, Product, and ShoppingCart
# Create TestShoppingWorkflow class for integration testing
# Add setUp method with sample products and empty cart
# Add integration tests:
# - test adding multiple products to cart
# - test removing product updates total correctly
# - test adding product reduces stock
# - test cart total reflects all items

import unittest

from cart import ShoppingCart
from product import Product


class TestShoppingWorkflow(unittest.TestCase):
    def setUp(self):
        self.cart = ShoppingCart()
        self.apple = Product(1, "Apple", 1.5, 10)
        self.banana = Product(2, "Banana", 2.0, 5)

    def test_adding_multiple_products_to_cart(self):
        self.cart.add_item(self.apple, 2)
        self.cart.add_item(self.banana, 1)
        self.assertEqual(self.cart.get_item_count(), 3)

    def test_removing_product_updates_total_correctly(self):
        self.cart.add_item(self.apple, 2)
        self.cart.add_item(self.banana, 1)
        self.cart.remove_item(1)
        self.assertEqual(self.cart.get_total(), 2.0)

    def test_adding_product_reduces_stock(self):
        self.apple.reduce_stock(2)
        self.assertEqual(self.apple.stock, 8)

    def test_cart_total_reflects_all_items(self):
        self.cart.add_item(self.apple, 2)
        self.cart.add_item(self.banana, 3)
        self.assertEqual(self.cart.get_total(), 9.0)


if __name__ == "__main__":
    unittest.main()
