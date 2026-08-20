import unittest

from account import BankAccount


class TestBankAccount(unittest.TestCase):
    def setUp(self):
        self.account = BankAccount(100)

    def test_initial_balance_is_zero_by_default(self):
        account = BankAccount()
        self.assertEqual(account.balance, 0)

    def test_deposit_updates_balance_and_returns_new_balance(self):
        self.assertEqual(self.account.deposit(50), 150)
        self.assertEqual(self.account.balance, 150)

    def test_withdraw_updates_balance_and_returns_new_balance(self):
        self.assertEqual(self.account.withdraw(25), 75)
        self.assertEqual(self.account.balance, 75)

    def test_deposit_and_withdraw_together_update_balance(self):
        self.account.deposit(50)
        self.account.withdraw(25)
        self.assertEqual(self.account.balance, 125)

    def test_is_active_depends_on_balance(self):
        self.assertTrue(self.account.is_active)

        self.account.withdraw(200)
        self.assertFalse(self.account.is_active)

    def test_transaction_count_tracks_operations(self):
        self.account.deposit(50)
        self.account.withdraw(25)
        self.assertEqual(self.account.get_transaction_count(), 2)

    def test_balance_after_deposit_is_greater_than_initial(self):
        self.account.deposit(10)
        self.assertGreater(self.account.balance, 100)

    def test_balance_after_withdraw_is_less_than_initial(self):
        self.account.withdraw(10)
        self.assertLess(self.account.balance, 100)

    def test_balance_after_valid_withdraw_is_not_negative(self):
        self.account.withdraw(50)
        self.assertGreaterEqual(self.account.balance, 0)
# Add test using assertRaises for ValueError when depositing negative amountexit(0)
    def test_deposit_negative_amount_raises_value_error(self):
        with self.assertRaises(ValueError):
            self.account.deposit(-10)


if __name__ == "__main__":
    unittest.main()

 