// SPDX-FileCopyrightText: 2026 Iyad
// SPDX-License-Identifier: Apache-2.0

package handler

import (
	"net/http"

	"github.com/a-h/templ"

	"github.com/iyadzargar/iyadzargar.com/web/views"
)

// Register mounts the site's routes on mux.
func (h *Handler) Register(mux *http.ServeMux) {
	mux.Handle("GET /{$}", templ.Handler(views.Home(h.site)))
	mux.Handle("GET /projects", templ.Handler(views.Projects(h.site)))
	mux.Handle("GET /blog", templ.Handler(views.Blog(h.site)))
	mux.HandleFunc("GET /blog/feed.xml", h.blogFeed)
	mux.HandleFunc("GET /blog/{slug}", h.blogPost)
	// About lives on the home page now. Keep old links working.
	mux.Handle("GET /about", http.RedirectHandler("/#about", http.StatusMovedPermanently))
	mux.HandleFunc("GET /contact", h.contactPage)
	mux.Handle("POST /contact", h.contactRateLimit(http.HandlerFunc(h.contactSubmit)))
}
