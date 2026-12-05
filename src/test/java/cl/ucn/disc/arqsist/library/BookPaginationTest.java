/*
 * Copyright (c) 2026. Arquitectura de Sistemas, DISC, UCN, Antofagasta.
 */

package cl.ucn.disc.arqsist.library;

import cl.ucn.disc.arqsist.library.dao.BookDao;
import cl.ucn.disc.arqsist.library.db.Database;
import cl.ucn.disc.arqsist.library.model.Book;
import cl.ucn.disc.arqsist.library.model.Page;
import cl.ucn.disc.arqsist.library.service.BookService;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Checks the pagination contract for the book catalog (Error #20).
 */
final class BookPaginationTest {

    /**
     * Pages are ordered and bounded, the total remains global, and invalid values are rejected.
     */
    @Test
    void returnsOrderedPagesAndRejectsInvalidInputs() throws Exception {
        Database db = new Database("jdbc:sqlite::memory:");
        BookDao bookDao = new BookDao(db.connectionSource());
        BookService service = new BookService(bookDao);
        IntStream.rangeClosed(1, 25).forEach(id ->
                service.create(new Book("Book " + id, "Author", "isbn-" + id, 1)));

        Page<Book> secondPage = service.listPage(2, 10);
        assertEquals(2, secondPage.page());
        assertEquals(10, secondPage.size());
        assertEquals(25, secondPage.total());
        assertEquals(10, secondPage.items().size());
        assertEquals(List.of(11, 12, 13, 14, 15, 16, 17, 18, 19, 20),
                secondPage.items().stream().map(Book::getId).toList());

        Page<Book> lastPage = service.listPage(3, 10);
        assertEquals(25, lastPage.total());
        assertEquals(List.of(21, 22, 23, 24, 25), lastPage.items().stream().map(Book::getId).toList());

        Page<Book> afterLastPage = service.listPage(4, 10);
        assertTrue(afterLastPage.items().isEmpty());
        assertEquals(25, afterLastPage.total());

        assertThrows(IllegalArgumentException.class, () -> service.listPage(0, 10));
        assertThrows(IllegalArgumentException.class, () -> service.listPage(1, 0));
        assertThrows(IllegalArgumentException.class, () -> service.listPage(1, 101));
    }
}
