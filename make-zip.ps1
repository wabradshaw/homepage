# Builds homepage.zip for upload: everything in this folder except the things listed below.
# Run it from anywhere:  powershell -File C:\Code\homepage\make-zip.ps1

# Folders to leave out (matched by name, wherever they are)
$excludeFolders = @(
	".git",
	"originals"            # full-size gallery photos; the site uses the resized copies
)

# Files to leave out (wildcards allowed, matched wherever they are)
$excludeFiles = @(
	"*-source.svg",        # Inkscape source files
	"spin-demo.html",      # wheel animation test page
	"*.zip",
	"*.ps1",
	".gitignore"
)

$root  = $PSScriptRoot
$stage = Join-Path $env:TEMP "homepage-zip"
$zip   = Join-Path $root "homepage.zip"

# Copy what's wanted into a temporary folder, then zip that folder
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
robocopy $root $stage /E /XD $excludeFolders /XF $excludeFiles /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Copy failed (robocopy exit code $LASTEXITCODE)" }

if (Test-Path $zip) { Remove-Item $zip -Force }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($zip, "Create")
try {
	foreach ($file in Get-ChildItem $stage -Recurse -File) {
		# Forward slashes, so the folders unzip correctly on any server
		$name = $file.FullName.Substring($stage.Length + 1).Replace("\", "/")
		[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $name) | Out-Null
	}
} finally {
	$archive.Dispose()
}
Remove-Item $stage -Recurse -Force

"Created {0} ({1:N1} MB)" -f $zip, ((Get-Item $zip).Length / 1MB)
