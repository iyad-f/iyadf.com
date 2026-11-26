// SPDX-FileCopyrightText: 2026 Iyad
// SPDX-License-Identifier: Apache-2.0

package handler

import (
	"encoding/xml"
	"net/http"
	"time"
)

// atomFeed is the blog as an Atom 1.0 document.
type atomFeed struct {
	XMLName xml.Name    `xml:"http://www.w3.org/2005/Atom feed"`
	Title   string      `xml:"title"`
	ID      string      `xml:"id"`
	Updated string      `xml:"updated"`
	Author  atomPerson  `xml:"author"`
	Links   []atomLink  `xml:"link"`
	Entries []atomEntry `xml:"entry"`
}

type atomPerson struct {
	Name string `xml:"name"`
	URI  string `xml:"uri,omitempty"`
}

type atomLink struct {
	Href string `xml:"href,attr"`
	Rel  string `xml:"rel,attr,omitempty"`
	Type string `xml:"type,attr,omitempty"`
}

type atomEntry struct {
	Title   string     `xml:"title"`
	ID      string     `xml:"id"`
	Link    atomLink   `xml:"link"`
	Updated string     `xml:"updated"`
	Summary string     `xml:"summary"`
	Tags    []atomTerm `xml:"category"`
}

type atomTerm struct {
	Term string `xml:"term,attr"`
}

// feedEpoch stands in for the feed's update time before any post exists.
var feedEpoch = time.Date(2026, time.January, 1, 0, 0, 0, 0, time.UTC)

// blogFeed serves the blog as an Atom feed, newest post first.
func (h *Handler) blogFeed(w http.ResponseWriter, _ *http.Request) {
	o := h.site.Owner
	updated := feedEpoch
	if len(h.site.Posts) > 0 {
		updated = h.site.Posts[0].Date
	}

	feed := atomFeed{
		Title:   o.Name,
		ID:      o.URL + "/blog",
		Updated: updated.UTC().Format(time.RFC3339),
		Author:  atomPerson{Name: o.Name, URI: o.URL},
		Links: []atomLink{
			{Href: o.URL + "/blog/feed.xml", Rel: "self", Type: "application/atom+xml"},
			{Href: o.URL + "/blog", Rel: "alternate", Type: "text/html"},
		},
	}
	for _, p := range h.site.Posts {
		url := o.URL + "/blog/" + p.Slug
		e := atomEntry{
			Title:   p.Title,
			ID:      url,
			Link:    atomLink{Href: url, Rel: "alternate", Type: "text/html"},
			Updated: p.Date.UTC().Format(time.RFC3339),
			Summary: p.Summary,
		}
		for _, t := range p.Tags {
			e.Tags = append(e.Tags, atomTerm{Term: t})
		}
		feed.Entries = append(feed.Entries, e)
	}

	w.Header().Set("Content-Type", "application/atom+xml; charset=utf-8")
	_, _ = w.Write([]byte(xml.Header))
	enc := xml.NewEncoder(w)
	enc.Indent("", "  ")
	if err := enc.Encode(feed); err != nil {
		h.logger.Error("encode feed", "err", err)
	}
}
