"""Write credits.html: where the course comes from, its license, and other people's work in it."""
import chrome
import course

BODY = """<section id="where-it-comes-from">
<h2>Where it comes from</h2>
<p>This course follows {book}</p>
<p>It takes the book’s order of topics, and its definitions, theorems, and algorithms. The words, the mail room, the figures, the labs, and the programs are our own, and no text or figure from the book is in here. It isn’t an official companion: neither the authors nor the publisher have anything to do with it.</p>
</section>
<section id="license">
<h2>License</h2>
<p>Our own text, figures, labs, pages, and programs are under the <a href="{source}/blob/main/LICENSE">MIT + No Capture License</a>, MITNC-1.1 for short. You may use them, change them, share them, and even sell what you make of them, as long as the copyright notice and the whole license travel with them. One group is left out: certain companies that train AI models on other people’s public work, and the license says exactly which. So it isn’t an “open source” license in the official sense.</p>
</section>
<section id="other-peoples-work">
<h2>Other people’s work</h2>
<ul>
<li>The drawing code of the labs is adapted from the <a href="https://github.com/kaganin/iwrzwr-visual-archive">iwrzwr visual archive</a> by Kagan Yaldizkaya, MIT License.</li>
<li>The figures follow the <a href="https://github.com/cathrynlavery/diagram-design">diagram-design</a> skill, MIT License.</li>
<li>The formulas are set with <a href="https://katex.org/">KaTeX</a>, MIT License.</li>
<li>The Python that runs in the page is <a href="https://pyodide.org/">Pyodide</a>, Mozilla Public License 2.0, with CPython inside, under the Python Software Foundation License.</li>
<li>The fonts are <a href="https://fonts.google.com/specimen/Rubik">Rubik</a>, <a href="https://fonts.google.com/specimen/Literata">Literata</a>, and <a href="https://www.jetbrains.com/lp/mono/">JetBrains Mono</a>, all under the <a href="https://openfontlicense.org/">SIL Open Font License</a>.</li>
<li>The vegetable characters come from <a href="https://www.estacouveflor.com/">estacouveflor.com</a>, and they aren’t part of our license.</li>
</ul>
<p>The complete list, with every notice, is in <a href="{source}/blob/main/NOTICE">NOTICE</a>.</p>
</section>"""


def build():
    path = course.ROOT / "credits.html"
    body = BODY.format(book=chrome.BOOK.replace(", told our own way.", "."), source=chrome.SOURCE)
    path.write_text(chrome.standalone("Credits", "Whose ideas, and what you may do with all of it.", body), encoding="utf-8")
    print(path)


if __name__ == "__main__":
    build()
