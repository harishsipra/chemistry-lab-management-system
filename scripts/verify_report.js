const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ps = `
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('C:/Users/zalaa/Desktop/minor1/3D_Chemistry_Lab_Project_Report_Formatted.docx')
Write-Output "=== Entries in generated docx ==="
$entries = $zip.Entries | Select-Object -ExpandProperty FullName
Write-Output "Total entries: $($entries.Count)"
Write-Output "Media files: $(($entries | Where-Object { $_ -like 'word/media/*' }).Count)"

$entry = $zip.GetEntry('word/document.xml')
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$docXml = $reader.ReadToEnd()
$reader.Close(); $stream.Close(); $zip.Dispose()

[xml]$xDoc = $docXml
$ns = @{ w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main' }

$sectPr = Select-Xml -Xml $xDoc -XPath '//w:sectPr' -Namespace $ns
Write-Output "Total sectPr (sections): $($sectPr.Count)"
foreach ($s in $sectPr) {
    $pgMar = Select-Xml -Xml $s.Node -XPath './w:pgMar' -Namespace $ns
    if ($pgMar) {
        Write-Output "pgMar: top=$($pgMar.Node.GetAttribute('w:top')) right=$($pgMar.Node.GetAttribute('w:right')) bottom=$($pgMar.Node.GetAttribute('w:bottom')) left=$($pgMar.Node.GetAttribute('w:left'))"
    }
}

$tbls = Select-Xml -Xml $xDoc -XPath '//w:tbl' -Namespace $ns
Write-Output "Total tables in output: $($tbls.Count)"

$drawings = Select-Xml -Xml $xDoc -XPath '//w:drawing' -Namespace $ns
Write-Output "Total drawings in output: $($drawings.Count)"

$pNodes = Select-Xml -Xml $xDoc -XPath '//w:p' -Namespace $ns
Write-Output "Total paragraphs: $($pNodes.Count)"
`;

fs.writeFileSync('C:/Users/zalaa/Desktop/minor1/scripts/verify_report.ps1', ps);
console.log('Saved verify_report.ps1');
