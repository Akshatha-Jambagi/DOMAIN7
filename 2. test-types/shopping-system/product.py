# Create a Product class with id, name, price, and stock attributes
# Add methods: is_available() to check stock > 0
# Add method: reduce_stock(quantity) to decrease stock.

class Product:
    def __init__(self, id, name, price, stock):
        self.id = id
        self.name = name
        self.price = price
        self.stock = stock

    def is_available(self):
        return self.stock > 0

    def reduce_stock(self, quantity):
        if quantity < 0:
            raise ValueError("Quantity cannot be negative")
        if quantity > self.stock:
            raise ValueError("Not enough stock available")
        self.stock -= quantity
        return self.stock
