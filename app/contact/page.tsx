import { site } from "../../lib/site";
import { Frame, Contact } from "../site";
export const metadata = { title: "Contact | " + site.profile.name };
export default function ContactPage() {
  return (
    <Frame>
      <main>
        <h1>Contact</h1>
        <section>
          <Contact />
        </section>
      </main>
    </Frame>
  );
}
