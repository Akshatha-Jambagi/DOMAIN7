# Import unittest, Product, and ShoppingCart
# Create TestProduct class with setUp method
# Add unit tests for Product class:
# - test product initialization
# - test is_available with stock
# - test is_available without stock
# - test reduce_stock with valid quantity
# - test reduce_stock with invalid quantity

# for cart class
# Create TestShoppingCart class with setUp method
# Add unit tests for ShoppingCart:
# - test add_item increases count
# - test remove_item decreases count
# - test get_total calculates correctly
# - test get_item_count returns correct number

import unittest

from cart import ShoppingCart
from product import Product


class TestProduct(unittest.TestCase):
    def setUp(self):
        self.product = Product(1, "Apple", 1.5, 10)

    def test_product_initialization(self):
        self.assertEqual(self.product.id, 1)
        self.assertEqual(self.product.name, "Apple")
        self.assertEqual(self.product.price, 1.5)
        self.assertEqual(self.product.stock, 10)

    def test_is_available_with_stock(self):
        self.assertTrue(self.product.is_available())

    def test_is_available_without_stock(self):
        self.product.stock = 0
        self.assertFalse(self.product.is_available())

    def test_reduce_stock_with_valid_quantity(self):
        remaining_stock = self.product.reduce_stock(3)
        self.assertEqual(remaining_stock, 7)
        self.assertEqual(self.product.stock, 7)

    def test_reduce_stock_with_invalid_quantity(self):
        with self.assertRaises(ValueError):
            self.product.reduce_stock(11)


class TestShoppingCart(unittest.TestCase):
    def setUp(self):
        self.cart = ShoppingCart()
        self.apple = Product(1, "Apple", 1.5, 10)
        self.banana = Product(2, "Banana", 2.0, 5)

    def test_add_item_increases_count(self):
        self.cart.add_item(self.apple, 2)
        self.assertEqual(self.cart.get_item_count(), 2)

    def test_remove_item_decreases_count(self):
        self.cart.add_item(self.apple, 1)
        self.cart.add_item(self.banana, 2)
        self.cart.remove_item(1)
        self.assertEqual(self.cart.get_item_count(), 2)

    def test_get_total_calculates_correctly(self):
        self.cart.add_item(self.apple, 2)
        self.cart.add_item(self.banana, 1)
        self.assertEqual(self.cart.get_total(), 5.0)

    def test_get_item_count_returns_correct_number(self):
        self.cart.add_item(self.apple, 3)
        self.cart.add_item(self.banana, 2)
        self.assertEqual(self.cart.get_item_count(), 5)


if __name__ == "__main__":
    unittest.main()
