const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Since docx is a zip file, let's extract word/document.xml and parse it directly using regex or xml parser
const { execSync } = require('child_process');

const ps = `
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('C:/Users/zalaa/.gemini/antigravity/brain/6d53fdbb-bb99-4a30-a575-2143c8ab9cdb/.user_uploaded/media_1792825192395_d05b5377.docx')
$entry = $zip.GetEntry('word/document.xml')
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$docXml = $reader.ReadToEnd()
$reader.Close()
$stream.Close()
$zip.Dispose()

[xml]$xDoc = $docXml
$ns = @{ w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main' }
$tables = Select-Xml -Xml $xDoc -XPath '//w:tbl' -Namespace $ns
Write-Output "Total tables: $($tables.Count)"

$tableData = @()
for ($i = 0; $i -lt $tables.Count; $i++) {
    $tbl = $tables[$i].Node
    $rows = Select-Xml -Xml $tbl -XPath './/w:tr' -Namespace $ns
    $tRows = @()
    foreach ($r in $rows) {
        $cells = Select-Xml -Xml $r.Node -XPath './/w:tc' -Namespace $ns
        $cellTexts = @()
        foreach ($c in $cells) {
            $t = (Select-Xml -Xml $c.Node -XPath './/w:t' -Namespace $ns | ForEach-Object { $_.Node.InnerText }) -join ''
            $cellTexts += $t.Trim()
        }
        $tRows += ,$cellTexts
    }
    $tableData += @{
        Index = $i + 1
        RowCount = $rows.Count
        Rows = $tRows
    }
}

$tableData | ConvertTo-Json -Depth 5 | Out-File -FilePath 'C:/Users/zalaa/Desktop/minor1/report_assets/tables.json' -Encoding utf8
Write-Output "Extracted tables to tables.json"
`;

fs.writeFileSync('C:/Users/zalaa/Desktop/minor1/scripts/dump_tables.ps1', ps);
console.log('Saved dump_tables.ps1');
