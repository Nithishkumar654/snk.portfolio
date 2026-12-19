# Nithish Kumar Sirigadde

[Live portfolio](https://nithishkumar654.github.io/snk.dev/)

The site uses plain HTML, CSS and JavaScript. Run `python -m http.server 4267`
from the project directory and open http://localhost:4267/.

Push commits to `main` to publish. The [Publish portfolio workflow](https://github.com/Nithishkumar654/snk.portfolio/actions/workflows/publish.yml)
checks JavaScript syntax and pushes changed site files to the `gh-pages`
branch of [snk.dev](https://github.com/Nithishkumar654/snk.dev). GitHub Pages
serves that branch. Keep only public files in the site directory.

You can also run the workflow manually from Actions on `main`. The encrypted
Actions secret `SNK_PAGES_KEY` corresponds to the write-enabled deploy key
named `snk.portfolio Pages publishing` in the hosting repository.

The previous source and published files are preserved in the hosting
repository on `backup-old-portfolio` and `backup-old-pages`.
