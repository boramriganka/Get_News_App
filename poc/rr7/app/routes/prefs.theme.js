import { redirect } from "react-router";

// Writes the theme cookie and returns to the originating page.
// No-JS-safe: the toggle in the header is a real <form method="post">.
export async function action({ request }) {
  const fd = await request.formData();
  const next = fd.get("theme") === "dark" ? "dark" : "light";
  const returnTo = typeof fd.get("returnTo") === "string" ? fd.get("returnTo") : "/";
  const safe = returnTo.startsWith("/") ? returnTo : "/";
  return redirect(safe, {
    headers: {
      "Set-Cookie": `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`,
    },
  });
}

export const loader = () => redirect("/");
