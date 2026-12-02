/**
 * Privacy policy (task 0017). The page is static text; the script only turns
 * the spam-safe e-mail stand-in into a working `mailto:` link (req. 3a: the
 * address is assembled here, never written in clear into the HTML).
 */
import "./style.css";
import { contactEmail, contactMailto } from "../../content/contact";

const slot = document.getElementById("contactEmail");
if (slot) {
  const link = document.createElement("a");
  link.href = contactMailto();
  // On narrow screens the address breaks before the "@" (<wbr>), not inside a word.
  const [user = "", domain = ""] = contactEmail().split("@");
  link.append(user, document.createElement("wbr"), `@${domain}`);
  slot.replaceChildren(link);
}
