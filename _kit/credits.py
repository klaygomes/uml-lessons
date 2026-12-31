"""Write credits.html: where the course comes from, its license, and other people's work in it."""
import chrome
import course
import words


def build():
    text = words.ui("credits")
    values = {"book": words.ui("kit")["book"], "source": chrome.SOURCE}
    body = "\n".join(f'<section id="{anchor}">\n<h2>{heading}</h2>\n' + "\n".join(lines).format(**values) + "\n</section>"
                     for anchor, heading, lines in text["sections"])
    path = course.ROOT / "credits.html"
    path.write_text(chrome.standalone(text["title"], text["lead"], body, path), encoding="utf-8")
    print(path)


if __name__ == "__main__":
    build()
