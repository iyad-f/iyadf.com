// SPDX-FileCopyrightText: 2026 Iyad
// SPDX-License-Identifier: Apache-2.0

(function () {
	"use strict";

	function initThemeToggle() {
		const button = document.getElementById("theme-toggle");
		if (!button) {
			return;
		}

		button.addEventListener("click", function () {
			const root = document.documentElement;
			root.classList.toggle("dark");
			localStorage.theme = root.classList.contains("dark") ? "dark" : "light";
		});
	}

	function initMobileNav() {
		const toggle = document.getElementById("nav-toggle");
		const menu = document.getElementById("mobile-menu");
		if (!toggle || !menu) {
			return;
		}

		function setOpen(open) {
			menu.classList.toggle("hidden", !open);
			toggle.setAttribute("aria-expanded", String(open));
		}

		toggle.addEventListener("click", function () {
			setOpen(menu.classList.contains("hidden"));
		});

		menu.querySelectorAll("a").forEach(function (link) {
			link.addEventListener("click", function () {
				setOpen(false);
			});
		});
	}

	function initToasts() {
		const region = document.getElementById("toast-region");
		if (!region) {
			return;
		}

		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		function dismiss(toast) {
			if (!toast) {
				return;
			}
			if (reduce) {
				toast.remove();
				return;
			}
			toast.classList.add("translate-x-4", "opacity-0");
			setTimeout(function () {
				toast.remove();
			}, 300);
		}

		// Toasts are added by htmx, so close is handled by delegation.
		region.addEventListener("click", function (event) {
			const close = event.target.closest("[data-toast-close]");
			if (close) {
				dismiss(close.closest("[data-kind]"));
			}
		});

		// Animate in and auto-dismiss each toast htmx swaps into the region.
		document.body.addEventListener("htmx:oobAfterSwap", function () {
			const toast = region.firstElementChild;
			if (!toast || toast.dataset.managed) {
				return;
			}
			toast.dataset.managed = "true";

			if (toast.dataset.kind === "ok") {
				const form = document.getElementById("contact-form");
				if (form) {
					form.reset();
				}
			}

			requestAnimationFrame(function () {
				toast.classList.remove("translate-x-4", "opacity-0");
			});

			setTimeout(function () {
				dismiss(toast);
			}, 5000);
		});
	}

	function initContactForm() {
		const form = document.getElementById("contact-form");
		if (!form) {
			return;
		}

		const button = form.querySelector("button[type=submit]");
		if (!button) {
			return;
		}

		// Swap the button to "Sending..." for the duration of the htmx request.
		form.addEventListener("htmx:beforeRequest", function () {
			button.dataset.label = button.innerHTML;
			button.textContent = "Sending…";
		});

		form.addEventListener("htmx:afterRequest", function () {
			if (button.dataset.label) {
				button.innerHTML = button.dataset.label;
				delete button.dataset.label;
			}
		});
	}

	function initCodeCopy() {
		// The clipboard API only exists on secure origins, so skip the button without it.
		if (!navigator.clipboard) {
			return;
		}

		const copyIcon =
			'<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>';
		const checkIcon =
			'<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

		document.querySelectorAll(".code-block").forEach(function (block) {
			const head = block.querySelector(".code-head");
			const code = block.querySelector("pre code");
			if (!head || !code) {
				return;
			}

			const button = document.createElement("button");
			button.type = "button";
			button.className = "code-copy";
			button.innerHTML = copyIcon + "<span>Copy</span>";
			head.appendChild(button);

			let timer;
			button.addEventListener("click", function () {
				navigator.clipboard.writeText(code.textContent.replace(/\n$/, "")).then(function () {
					button.innerHTML = checkIcon + "<span>Copied</span>";
					button.dataset.copied = "";
					clearTimeout(timer);
					timer = setTimeout(function () {
						button.innerHTML = copyIcon + "<span>Copy</span>";
						delete button.dataset.copied;
					}, 2000);
				});
			});
		});
	}

	function initStack() {
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reduce) {
			return;
		}

		// Open each stack once on load: collapse it, then let the slabs'
		// transition carry them back out to the stylesheet's gap.
		document.querySelectorAll(".iso-scene").forEach(function (scene) {
			scene.style.setProperty("--gap", "0px");
			requestAnimationFrame(function () {
				requestAnimationFrame(function () {
					scene.style.removeProperty("--gap");
				});
			});
		});
	}

	function initDescent() {
		const sections = Array.from(document.querySelectorAll("[data-layer]"));
		if (!sections.length || !("IntersectionObserver" in window)) {
			sections.forEach(function (s) {
				s.classList.add("is-visible");
			});
			return;
		}

		const iso = document.getElementById("iso");
		const intro = document.querySelector("[data-intro]");

		// Reveal each layer once as it comes into view.
		const reveal = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						entry.target.classList.add("is-visible");
						reveal.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.1, rootMargin: "0px 0px -10% 0px" },
		);

		// Light up the pinned slab for whichever section crosses the middle of
		// the viewport. The intro clears it.
		function activate(section) {
			if (!iso) {
				return;
			}
			const id = section.dataset.layer || "";
			iso.classList.toggle("has-active", id !== "");
			iso.querySelectorAll("[data-slab]").forEach(function (slab) {
				slab.classList.toggle("is-active", slab.dataset.slab === id);
			});
		}

		const track = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						activate(entry.target);
					}
				});
			},
			{ rootMargin: "-50% 0px -50% 0px" },
		);

		sections.forEach(function (s) {
			reveal.observe(s);
			track.observe(s);
		});
		if (intro) {
			track.observe(intro);
		}
	}

	initThemeToggle();
	initMobileNav();
	initContactForm();
	initToasts();
	initCodeCopy();
	initStack();
	initDescent();
})();
