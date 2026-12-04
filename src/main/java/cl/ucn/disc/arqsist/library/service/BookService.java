/*
 * Copyright (c) 2026. Arquitectura de Sistemas, DISC, UCN, Antofagasta.
 */

package cl.ucn.disc.arqsist.library.service;

import cl.ucn.disc.arqsist.library.dao.BookDao;
import cl.ucn.disc.arqsist.library.model.Book;
import cl.ucn.disc.arqsist.library.model.Page;

import java.util.List;

/**
 * The service of the book catalog.
 */
public final class BookService {

    /**
     * The book DAO.
     */
    private final BookDao dao;

    /**
     * The Constructor.
     *
     * @param dao The book DAO.
     */
    public BookService(BookDao dao) {
        this.dao = dao;
    }

    /**
     * Lists all the books.
     *
     * @return The list of all the books.
     */
    public List<Book> listAll() {
        return dao.findAll();
    }

    /**
     * Lists a page of books.
     *
     * @param page the page number, starting at 1
     * @param size the requested page size, between 1 and 100
     * @return the requested page and the total number of books
     * @throws IllegalArgumentException if the page or size is outside its valid range
     */
    public Page<Book> listPage(int page, int size) {
        if (page < 1) {
            throw new IllegalArgumentException("page must be >= 1");
        }
        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("size must be between 1 and 100");
        }
        long total = dao.count();
        long offset = (long) (page - 1) * size;
        return new Page<>(dao.listPage(offset, size), page, size, total);
    }

    /**
     * Finds a book by its ID.
     *
     * @param id The ID of the book.
     * @return The book, or null if it does not exist.
     */
    public Book findById(int id) {
        return dao.findById(id);
    }

    /**
     * Creates a book. The available copies are set to the total copies.
     *
     * @param book The book to create.
     * @return The created book.
     */
    public Book create(Book book) {
        book.setAvailableCopies(book.getTotalCopies());
        dao.create(book);
        return book;
    }

    /**
     * Takes one copy of a book out of the inventory.
     *
     * @param bookId The ID of the book.
     * @throws NotFoundException     if the book does not exist.
     * @throws IllegalStateException if the book has no available copies.
     */
    public void borrow(int bookId) {
        Book book = dao.findById(bookId);
        if (book == null) {
            throw new NotFoundException("Book not found: " + bookId);
        }
        if (book.getAvailableCopies() <= 0) {
            throw new IllegalStateException("No available copies of book " + bookId);
        }
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        dao.update(book);
    }

    /**
     * Puts one copy of a book back into the inventory.
     *
     * @param bookId The ID of the book.
     * @throws NotFoundException if the book does not exist.
     */
    public void returnCopy(int bookId) {
        Book book = dao.findById(bookId);
        if (book == null) {
            throw new NotFoundException("Book not found: " + bookId);
        }
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        dao.update(book);
    }
}
