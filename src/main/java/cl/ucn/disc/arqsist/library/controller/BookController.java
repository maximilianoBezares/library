/*
 * Copyright (c) 2026. Arquitectura de Sistemas, DISC, UCN, Antofagasta.
 */

package cl.ucn.disc.arqsist.library.controller;

import cl.ucn.disc.arqsist.library.model.Book;
import cl.ucn.disc.arqsist.library.service.BookService;
import io.javalin.config.JavalinConfig;

/**
 * The HTTP controller of the books. It only talks to the book service.
 */
public final class BookController {

    /**
     * The book service.
     */
    private final BookService service;

    /**
     * The Constructor.
     *
     * @param service The book service.
     */
    public BookController(BookService service) {
        this.service = service;
    }

    /**
     * Registers the routes of the books.
     *
     * @param config The Javalin configuration.
     */
    public void register(JavalinConfig config) {
        config.routes.get("/books", ctx -> {
            int page = intParam(ctx, "page", 1);
            int size = intParam(ctx, "size", 20);
            ctx.json(service.listPage(page, size));
        });
        config.routes.get("/books/{id}", ctx -> ctx.json(service.findById(Integer.parseInt(ctx.pathParam("id")))));
        config.routes.post("/books", ctx -> ctx.json(service.create(ctx.bodyAsClass(Book.class))));
    }

    /**
     * Reads an integer query parameter or returns its default when it is absent.
     *
     * @param ctx          the HTTP context
     * @param name         the query parameter name
     * @param defaultValue the value to use when the parameter is absent
     * @return the parsed value or the default
     */
    private static int intParam(io.javalin.http.Context ctx, String name, int defaultValue) {
        String value = ctx.queryParam(name);
        return value == null ? defaultValue : Integer.parseInt(value);
    }
}
