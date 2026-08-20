# create a Book class with title, author, and proce attributes

class Book:
    def __init__(self, title, author, price):
        self.title = title
        self.author = author
        self.price = price

# create a library classwith emptylist to store book.
class Library:
    def __init__(self):
        self.books = []    

        # add_book method to add a book to the library
    def add_book(self, book):
        self.books.append(book)

