# import library class and book class from library.py
from library import Library, Book

#write a pytest to check if the add_book method is working correctly
def test_add_book():
    library = Library()
    book = Book("The Great Gatsby", "F. Scott Fitzgerald", 10.99)
    library.add_book(book)
    assert len(library.books) == 1
    assert library.books[0].title == "The Great Gatsby"
    assert library.books[0].author == "F. Scott Fitzgerald"
    assert library.books[0].price == 10.99

def test_add_two_books(): 
    library = Library()
    book1 = Book("The Great Gatsby", "F. Scott Fitzgerald", 10.99)
    book2 = Book("To Kill a Mockingbird", "Harper Lee", 12.99)
    library.add_book(book1) 
    library.add_book(book2)
    assert len(library.books) == 2      
                  


    #create main function to run the test
if __name__ == "__main__":
    test_add_book()
    print("All tests passed!")