# Create BankAccount class with balance attribute (default 0)
# Add deposit(amount) method - adds to balance, returns new balance
# Add withdraw(amount) method - subtracts from balance, returns new balance
# Add is_active property - returns True if balance >= 0
# Add get_transaction_count() method - tracks number of transactions
class BankAccount:
    def __init__(self, balance=0):
        self.balance = balance
        self._transaction_count = 0

    def deposit(self, amount):
        self.balance += amount
        self._transaction_count += 1
        return self.balance

    def withdraw(self, amount):
        self.balance -= amount
        self._transaction_count += 1
        return self.balance

    @property
    def is_active(self):
        return self.balance >= 0

    def get_transaction_count(self):
        return self._transaction_count
