$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
if ($PSVersionTable.PSVersion -lt [version]'7.4') { throw 'Use PowerShell 7.4 or newer' }
if ((git branch --show-current) -ne 'main' -or (git status --porcelain)) {
    throw 'Commit your changes on main before publishing.'
}
if ((git remote get-url --push pages) -ne 'https://github.com/Nithishkumar654/snk.dev.git') {
    throw 'Check the pages remote in README.md.'
}
Get-ChildItem *.js | ForEach-Object { node --check $_.FullName }
git fetch pages gh-pages
$previous = git rev-parse refs/remotes/pages/gh-pages
$source = git rev-parse HEAD
git push -u origin main
# Publish a snapshot with the existing Pages commit as its parent.
$index = Join-Path (git rev-parse --absolute-git-dir) "publish-$PID.index"
try {
    $env:GIT_INDEX_FILE = $index
    git read-tree HEAD
    git update-index --force-remove README.md publish.ps1
    $tree = git write-tree
    if ($tree -eq (git rev-parse "$previous^{tree}")) { return }
    $commit = git commit-tree $tree -p $previous -m "Publish snk.portfolio $source"
    git push pages "${commit}:refs/heads/gh-pages"
} finally {
    Remove-Item Env:GIT_INDEX_FILE
    if (Test-Path -LiteralPath $index) { Remove-Item -LiteralPath $index }
}
