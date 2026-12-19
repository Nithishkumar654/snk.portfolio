$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
if ($PSVersionTable.PSVersion -lt [version]'7.4') { throw 'Use PowerShell 7.4 or newer' }
if ((git branch --show-current) -ne 'main' -or (git status --porcelain)) {
    throw 'Commit your changes on main before publishing.'
}
Get-ChildItem *.js | ForEach-Object { node --check $_.FullName }
git push -u origin main
